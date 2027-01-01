import { CopyButton } from '@/components/landing/CopyButton'
import { highlight, type SnippetLang } from '@/components/landing/highlight'

import styles from './quick-starts.module.css'

/** Plain text with `backticks` rendered as inline code. */
export function InlineText({ children }: { children: string }) {
  return children.split('`').map((part, i) =>
    i % 2 === 1 ? <code key={i} className={styles.inlineCode}>{part}</code> : part,
  )
}

export function CodeBlock({
  code,
  label,
  title = 'Terminal',
  lang = 'shell',
}: {
  code: string
  label: string
  title?: string
  lang?: SnippetLang
}) {
  return (
    <div className={styles.code}>
      <div className={styles.codeHead}>
        <span>{title}</span>
        <CopyButton text={code} label={label} className={styles.copy} />
      </div>
      {/* Focusable so keyboard users can scroll long commands. */}
      <pre className={styles.codeBody} tabIndex={0} role="region" aria-label={label}>
        <code>{highlight(code, lang)}</code>
      </pre>
    </div>
  )
}

export function ExpectedOutput({ text, label }: { text: string; label: string }) {
  return (
    <div className={styles.output}>
      <p className={styles.outputLabel}>You should see</p>
      <pre className={styles.codeBody} tabIndex={0} role="region" aria-label={label}>
        <samp>{text}</samp>
      </pre>
    </div>
  )
}
