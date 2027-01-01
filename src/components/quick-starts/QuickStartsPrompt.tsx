import Link from 'next/link'

import styles from './quick-starts.module.css'

/** Points people who are not in a cohort yet to the open guides. */
export function QuickStartsPrompt() {
  return (
    <section className={styles.prompt} aria-labelledby="quick-starts-prompt">
      <h2 id="quick-starts-prompt" className={styles.promptTitle}>Start building now</h2>
      <p className={styles.promptText}>
        Quick Starts are short guides to building with Zcash. You don’t need to be in a cohort.
      </p>
      <Link href="/quick-starts" className={styles.promptLink}>Try a Quick Start</Link>
    </section>
  )
}
