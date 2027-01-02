import Link from 'next/link'
import Sidebar from '@/components/nav/Sidebar'
import type { Profile } from '@/types'

// Shown in place of a lesson. The sidebar stays, so someone in two cohorts can
// switch to the one that is still open.
export default function AccessEnded({ name, role, cohort_id }: Pick<Profile, 'name' | 'role' | 'cohort_id'>) {
  return (
    <>
      <Sidebar role={role ?? 'student'} userName={name} userInitial={name?.[0]} cohort={cohort_id ?? undefined} />
      <main className="page-with-nav" style={{ display: 'grid', placeItems: 'center', background: 'var(--bg)' }}>
        <section style={{ width: 'min(100% - 48px, 480px)', padding: '32px', border: '1px solid var(--line-2)', borderRadius: '16px', background: 'var(--bg-1)', textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 12px', fontFamily: 'var(--serif)', fontSize: '30px', fontWeight: 400, color: 'var(--ink)' }}>Your access has ended</h1>
          <p style={{ margin: 0, color: 'var(--ink-3)', fontSize: '14px', lineHeight: 1.6 }}>
            You did not complete a new lesson in time, so this cohort&apos;s lessons, labs and chat are closed to you. Your progress and XP are saved.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
            <Link href="/portal" className="btn btn-primary">My Portal</Link>
            <Link href="/quick-starts" className="btn btn-ghost">Quick Starts</Link>
          </div>
        </section>
      </main>
    </>
  )
}
