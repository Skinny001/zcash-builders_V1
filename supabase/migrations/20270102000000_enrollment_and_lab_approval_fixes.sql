-- Zcash Builders — Enrollment and lab approval fixes
--
-- Fixes, all covered by supabase/tests/enrollment.test.sql and
-- supabase/tests/lab-auto-review.test.sql:
--   1. Region leads could not create a cohort: 'upcoming' was not an allowed status.
--   2. Region leads could not accept someone who already has an account: the
--      profiles guard only let admins change cohort_id.
--   3. Region leads could accept applications made to another cohort.
--   4. Automatic lab approval failed when it added XP.
--   5. The server-authoritative XP migration replaced the profiles guard with a
--      version that did not protect is_primary_admin. This restores it.
--   6. Accepting an applicant no longer filled an empty profile name.
--
-- Safe to run more than once. No data is deleted.

-- ── 1. Cohort status ─────────────────────────────────────────────────────────
alter table public.cohorts drop constraint if exists cohorts_status_check;
alter table public.cohorts add constraint cohorts_status_check
  check (status in ('upcoming', 'open', 'active', 'completed'));

-- ── 2. Profiles guard ────────────────────────────────────────────────────────
-- The single, final version. Two transaction-local flags let trusted functions
-- through: 'app.enroll' (accept_and_enroll) and 'app.award_xp' (XP awards).
-- Clients cannot set them, because the API only exposes functions in public.
create or replace function public.guard_profile_privileged_columns()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_enrolling boolean := coalesce(current_setting('app.enroll', true), '') = 'on';
begin
  -- Migrations, the SQL Editor and the service role have no signed-in user.
  -- Signed-in users always do, and the access rules only let them update their
  -- own row, so this does not open a hole.
  if auth.uid() is null or public.is_primary_admin() then
    return new;
  end if;

  if new.is_primary_admin is distinct from old.is_primary_admin then
    raise exception 'Not authorized to change primary admin' using errcode = '42501';
  end if;

  if new.role is distinct from old.role
     and not (public.has_capability('manage_admins')
              or (public.is_admin() and new.role = 'student')
              or (v_enrolling and old.role is null and new.role = 'student')) then
    raise exception 'Not authorized to change role' using errcode = '42501';
  end if;

  if new.cohort_id is distinct from old.cohort_id
     and not (public.is_admin() or v_enrolling) then
    raise exception 'Not authorized to change cohort' using errcode = '42501';
  end if;

  if new.xp is distinct from old.xp
     and not public.is_admin()
     and coalesce(current_setting('app.award_xp', true), '') <> 'on' then
    raise exception 'XP is awarded by the server, not set directly' using errcode = '42501';
  end if;

  return new;
end;
$$;

-- ── 3. Applications guard ────────────────────────────────────────────────────
-- Region leads may update applications to their cohort, for example to reject
-- one. They must not change whose application it is or move it to another
-- cohort, because accepting it enrolls the account with that email.
create or replace function public.guard_application_identity()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.email is distinct from old.email or new.cohort_id is distinct from old.cohort_id then
    raise exception 'Not authorized to change the applicant or cohort' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_application_identity on public.applications;
create trigger guard_application_identity
  before update on public.applications
  for each row execute function public.guard_application_identity();

-- ── 4. Accept and enroll ─────────────────────────────────────────────────────
-- Admins can place any application in any cohort. Region leads can only accept
-- applications made to a cohort they lead, and cannot take a builder out of a
-- cohort led by someone else.
create or replace function public.accept_and_enroll(
  p_application_id  uuid,
  p_cohort_id       text,
  p_admin_notes     text default null
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_admin        boolean := public.is_admin();
  v_app             public.applications%rowtype;
  v_profile_id      uuid;
  v_current_cohort  text;
begin
  if not (v_is_admin or public.is_lead_of(p_cohort_id)) then
    return json_build_object('ok', false, 'message', 'Unauthorized');
  end if;

  select * into v_app
  from public.applications
  where id = p_application_id
  for update;

  -- A lead gets the same answer for a missing application and someone else's.
  if not found or (not v_is_admin and v_app.cohort_id is distinct from p_cohort_id) then
    return json_build_object('ok', false, 'message', 'Application not found');
  end if;

  select p.id, p.cohort_id into v_profile_id, v_current_cohort
  from public.profiles p
  join auth.users u on u.id = p.id
  where lower(u.email) = lower(btrim(v_app.email))
  limit 1;

  if not v_is_admin
     and v_current_cohort is not null
     and v_current_cohort <> p_cohort_id
     and not public.is_lead_of(v_current_cohort) then
    return json_build_object('ok', false, 'message',
      'This builder is already in another cohort. Ask an admin to move them.');
  end if;

  update public.applications set
    status      = 'accepted',
    cohort_id   = p_cohort_id,
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    admin_notes = coalesce(p_admin_notes, admin_notes)
  where id = p_application_id;

  if v_profile_id is not null then
    perform set_config('app.enroll', 'on', true);
    update public.profiles set
      -- Keep a name the builder already set; otherwise use the application's.
      name        = coalesce(nullif(btrim(name), ''), v_app.name),
      cohort_id   = p_cohort_id,
      enrolled_at = now(),
      role        = coalesce(role, 'student')
    where id = v_profile_id;
    perform set_config('app.enroll', '', true);
  end if;

  return json_build_object(
    'ok',               true,
    'profile_enrolled', v_profile_id is not null,
    'message',          case when v_profile_id is not null
                          then 'Accepted and enrolled in ' || p_cohort_id
                          else 'Accepted — will be enrolled on first sign-in'
                        end
  );
end;
$$;

revoke all on function public.accept_and_enroll(uuid, text, text) from public, anon;
grant execute on function public.accept_and_enroll(uuid, text, text) to authenticated;

-- ── 5. Create a regional cohort ──────────────────────────────────────────────
-- Same as before, except that a caller without a profile or role is refused.
-- The old check let them through, because "null not in (...)" is not true.
create or replace function public.create_regional_cohort(
  p_cohort_id     text,
  p_name          text,
  p_region        text,
  p_language      text    default 'en',
  p_timezone      text    default 'UTC',
  p_description   text    default null,
  p_website       text    default null,
  p_start_date    date    default null,
  p_end_date      date    default null,
  p_max_students  int     default 30
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin_or_lead() then
    return json_build_object('ok', false, 'message', 'Only region leads or admins can create cohorts');
  end if;

  insert into public.cohorts (
    id, name, region, region_lead_id, language, timezone,
    description, website, start_date, end_date, max_students,
    status, is_public
  ) values (
    p_cohort_id, p_name, p_region, auth.uid(), p_language, p_timezone,
    p_description, p_website, p_start_date, p_end_date, p_max_students,
    'upcoming', true
  );

  -- tag the lead's own profile with this region
  update public.profiles set region = p_region where id = auth.uid();

  return json_build_object('ok', true, 'cohort_id', p_cohort_id);
end;
$$;

revoke all on function public.create_regional_cohort(text,text,text,text,text,text,text,date,date,int) from public, anon;
grant execute on function public.create_regional_cohort(text,text,text,text,text,text,text,date,date,int) to authenticated;

-- ── 6. Automatic lab approval ────────────────────────────────────────────────
-- Same rules as before. It now unlocks XP while it awards it, locks the
-- submission so two calls at once cannot award twice, and clears both flags.
create or replace function public.apply_lab_auto_review(
  p_submission_id uuid,
  p_passed        boolean,
  p_detail        text default null
)
returns json language plpgsql security definer set search_path = '' as $$
declare
  v_sub   public.lab_submissions%rowtype;
  v_mode  text;
  v_xp    int;
begin
  select * into v_sub from public.lab_submissions where id = p_submission_id for update;
  if v_sub.user_id is null then
    return json_build_object('ok', false, 'message', 'Submission not found');
  end if;

  select c.lab_review_mode into v_mode
  from public.profiles p join public.cohorts c on c.id = p.cohort_id
  where p.id = v_sub.user_id;
  if coalesce(v_mode, 'manual') <> 'auto' then
    return json_build_object('ok', false, 'message', 'Cohort is not in auto mode');
  end if;

  -- Never override a decision already made (e.g. a mentor got there first).
  if v_sub.status = 'approved' then
    return json_build_object('ok', true, 'already', true, 'status', v_sub.status);
  end if;

  perform set_config('app.auto_review', 'on', true);

  if not p_passed then
    update public.lab_submissions
      set status = 'revision_requested',
          feedback = coalesce(p_detail, 'Automatic check could not verify this submission. A mentor will review it.'),
          reviewed_at = now()
    where id = p_submission_id;
    perform set_config('app.auto_review', '', true);
    return json_build_object('ok', true, 'approved', false);
  end if;

  v_xp := coalesce((select xp from public.lab_catalog where id = v_sub.lab_id), 0);

  update public.lab_submissions
    set status = 'approved',
        xp_awarded = v_xp,
        feedback = coalesce(p_detail, 'Auto-approved: submission verified by the platform.'),
        reviewed_at = now()
  where id = p_submission_id;
  perform set_config('app.auto_review', '', true);

  if v_xp > coalesce(v_sub.xp_awarded, 0) then
    perform set_config('app.award_xp', 'on', true);
    update public.profiles
      set xp = coalesce(xp, 0) + (v_xp - coalesce(v_sub.xp_awarded, 0))
    where id = v_sub.user_id;
    perform set_config('app.award_xp', '', true);
  end if;

  return json_build_object('ok', true, 'approved', true, 'xp_awarded', v_xp);
end;
$$;

revoke all on function public.apply_lab_auto_review(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.apply_lab_auto_review(uuid, boolean, text) to service_role;

notify pgrst, 'reload schema';
