import type { ReactNode } from 'react'
import Link from 'next/link'

import styles from './quick-starts.module.css'

/** Page frame for the public Quick Starts pages: header, content and footer. */
export function QuickStartsShell({ children }: { children: ReactNode }) {
  return (
    <div className={`page-public ${styles.page}`}>
      <a href="#main" className={styles.skip}>Skip to content</a>

      <header className={styles.header}>
        <Link href="/" className={styles.logo}>Zcash <em>Builders</em></Link>
        <nav aria-label="Main" className={styles.nav}>
          <Link href="/quick-starts" className={styles.navLink}>Quick Starts</Link>
          <Link href="/learn" className={`${styles.navLink} ${styles.navOptional}`}>Curriculum</Link>
          <Link href="/apply" className={`btn btn-ghost ${styles.navButton}`}>Apply</Link>
        </nav>
      </header>

      <main id="main" className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <span>Zcash Builders · Community-run</span>
        <Link href="/">Home</Link>
      </footer>
    </div>
  )
}
