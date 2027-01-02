-- Automatic lab approval: who can trigger it, and that XP is awarded once.
-- The transaction rolls back its fixtures.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(10);

insert into public.cohorts (id, name, lab_review_mode) values
  ('lab-auto', 'Lab auto', 'auto'), ('lab-manual', 'Lab manual', 'manual');
insert into auth.users (
  id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'lab-auto@example.invalid', '{}', '{}', now(), now()),
  ('50000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'lab-manual@example.invalid', '{}', '{}', now(), now());
update public.profiles set cohort_id = 'lab-auto' where id = '50000000-0000-0000-0000-000000000001';
update public.profiles set cohort_id = 'lab-manual' where id = '50000000-0000-0000-0000-000000000002';
insert into public.lab_submissions (id, user_id, lab_id, stage) values
  ('60000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'lab-00', '00'),
  ('60000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000001', 'lab-01', '01'),
  ('60000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000002', 'lab-00', '00');

set local role service_role;
select lives_ok(
  $$select public.apply_lab_auto_review('60000000-0000-0000-0000-000000000001', true)$$,
  'the server can approve a lab automatically'
);
select is(
  (select status from public.lab_submissions where id = '60000000-0000-0000-0000-000000000001'),
  'approved', 'the lab is approved'
);
select is(
  (select xp from public.profiles where id = '50000000-0000-0000-0000-000000000001'),
  200, 'the learner gets the lab''s XP'
);
select lives_ok(
  $$select public.apply_lab_auto_review('60000000-0000-0000-0000-000000000001', true)$$,
  'approving the same lab again is safe'
);
select is(
  (select xp from public.profiles where id = '50000000-0000-0000-0000-000000000001'),
  200, 'XP is awarded only once'
);
select lives_ok(
  $$select public.apply_lab_auto_review('60000000-0000-0000-0000-000000000002', false)$$,
  'the server can send a lab back'
);
select is(
  (select status || ' ' || xp_awarded from public.lab_submissions where id = '60000000-0000-0000-0000-000000000002'),
  'revision_requested 0', 'a lab that is sent back earns no XP'
);
select is(
  public.apply_lab_auto_review('60000000-0000-0000-0000-000000000003', true) ->> 'ok',
  'false', 'labs in a manual cohort are left for a mentor'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '50000000-0000-0000-0000-000000000001', true);
select throws_ok(
  $$select public.apply_lab_auto_review('60000000-0000-0000-0000-000000000002', true)$$,
  '42501', null, 'a learner cannot approve their own lab'
);
-- Runs in the same transaction as the approvals above, so this also checks that
-- an approval does not leave XP unlocked behind it.
select throws_ok(
  $$update public.profiles set xp = 9999 where id = auth.uid()$$,
  '42501', null, 'XP is locked again after an approval'
);

select * from finish();
rollback;
