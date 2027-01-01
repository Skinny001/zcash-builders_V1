// Quick Starts list — /quick-starts
// Public: no sign-in, application or Supabase configuration needed.

import type { Metadata } from 'next'
import Link from 'next/link'

import { QuickStartsShell } from '@/components/quick-starts/QuickStartsShell'
import styles from '@/components/quick-starts/quick-starts.module.css'
import { QUICK_STARTS } from '@/lib/quick-starts/guides'

const title = 'Quick Starts'
const description =
  'Short, practical guides to get you building with Zcash. Open to everyone, with no account or application.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website' },
}

export default function QuickStartsPage() {
  return (
    <QuickStartsShell>
      <h1 className="text-h1">Quick Starts</h1>
      <p className={styles.lead}>
        Short guides that get you building with Zcash on your own machine. Open to everyone: no
        account, no application and no deadline.
      </p>

      <ul className={styles.list}>
        {QUICK_STARTS.map(guide => (
          <li key={guide.slug} className={styles.listItem}>
            <Link href={`/quick-starts/${guide.slug}`} className={styles.listLink}>
              <h2 className={styles.listTitle}>{guide.title}</h2>
              <p className={styles.listSummary}>{guide.summary}</p>
              <p className={styles.listMeta}>
                About {guide.minutes} minutes, {guide.difficulty.toLowerCase()}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </QuickStartsShell>
  )
}
