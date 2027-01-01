// A single Quick Start guide — /quick-starts/[slug]
// Every guide is prerendered at build time; any other slug is a normal 404.

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CodeBlock, ExpectedOutput, InlineText } from '@/components/quick-starts/GuideContent'
import { QuickStartsShell } from '@/components/quick-starts/QuickStartsShell'
import styles from '@/components/quick-starts/quick-starts.module.css'
import { QUICK_STARTS, getNextQuickStart, getQuickStart } from '@/lib/quick-starts/guides'

export const dynamicParams = false

export function generateStaticParams() {
  return QUICK_STARTS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/quick-starts/[slug]'>): Promise<Metadata> {
  const guide = getQuickStart((await params).slug)
  if (!guide) return {}
  const { title, summary: description } = guide
  return { title, description, openGraph: { title, description, type: 'article' } }
}

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

export default async function QuickStartPage({ params }: PageProps<'/quick-starts/[slug]'>) {
  const guide = getQuickStart((await params).slug)
  if (!guide) notFound()
  const next = getNextQuickStart(guide.slug)

  return (
    <QuickStartsShell>
      <article>
        <Link href="/quick-starts" className={styles.back}>← All Quick Starts</Link>
        <h1 className="text-h1">{guide.title}</h1>
        <p className={styles.lead}><InlineText>{guide.summary}</InlineText></p>

        <dl className={styles.facts}>
          <div><dt>Time</dt><dd>About {guide.minutes} minutes</dd></div>
          <div><dt>Level</dt><dd>{guide.difficulty}</dd></div>
          <div><dt>Written for</dt><dd>{guide.tool.name} {guide.tool.version}</dd></div>
          {guide.tested && (
            <div>
              <dt>Last tested</dt>
              <dd>{formatDate(guide.tested.on)}, {guide.tested.platform}</dd>
            </div>
          )}
        </dl>

        {!guide.tested && (
          <p className={styles.notice}>
            We haven’t finished testing this guide yet, so a step may not work exactly as shown.
          </p>
        )}

        <section className={styles.section} aria-labelledby="outcome">
          <h2 id="outcome" className={styles.heading}>What you’ll have</h2>
          <p className={styles.text}><InlineText>{guide.outcome}</InlineText></p>
        </section>

        <section className={styles.section} aria-labelledby="before">
          <h2 id="before" className={styles.heading}>Before you start</h2>
          <ul className={styles.prereqs}>
            {guide.prerequisites.map(item => (
              <li key={item.label}>
                {item.guide
                  ? <Link href={`/quick-starts/${item.guide}`} className={styles.textLink}>{item.label}</Link>
                  : <span>{item.label}</span>}
                {item.check && <code className={styles.inlineCode}>{item.check}</code>}
              </li>
            ))}
          </ul>
        </section>

        <ol className={styles.steps}>
          {guide.steps.map((step, i) => (
            <li key={step.title} className={styles.step}>
              <h2 className={`${styles.heading} ${styles.stepTitle}`}>
                <span className={styles.stepNumber}>{i + 1}.</span>
                <span>{step.title}</span>
              </h2>
              <p className={styles.text}><InlineText>{step.body}</InlineText></p>
              {step.file && (
                <CodeBlock
                  code={step.file.code}
                  label={`file for step ${i + 1}`}
                  title={step.file.name}
                  lang="ts"
                />
              )}
              {step.commands && (
                <CodeBlock code={step.commands} label={`commands for step ${i + 1}`} />
              )}
              {step.output && (
                <ExpectedOutput text={step.output} label={`Expected output for step ${i + 1}`} />
              )}
              {step.note && <p className={styles.text}><InlineText>{step.note}</InlineText></p>}
            </li>
          ))}
        </ol>

        <section className={styles.section} aria-labelledby="problems">
          <h2 id="problems" className={styles.heading}>If something goes wrong</h2>
          <dl className={styles.problems}>
            {guide.troubleshooting.map(item => (
              <div key={item.problem}>
                <dt>{item.problem}</dt>
                <dd><InlineText>{item.fix}</InlineText></dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${styles.section} ${styles.next}`} aria-labelledby="next">
          <h2 id="next" className={styles.heading}>What’s next</h2>
          <ul className={styles.choices}>
            <li>
              <h3 className={styles.choiceTitle}>{next ? 'Keep exploring' : 'Pick another guide'}</h3>
              <p className={styles.text}>
                {next
                  ? <InlineText>{next.summary}</InlineText>
                  : 'That was the last guide for now. Go back to any you haven’t tried yet.'}
              </p>
              <Link
                href={next ? `/quick-starts/${next.slug}` : '/quick-starts'}
                className={`btn btn-primary ${styles.choiceLink}`}
              >
                {next ? next.title : 'All Quick Starts'}
              </Link>
            </li>
            <li>
              <h3 className={styles.choiceTitle}>Join the Global Cohort</h3>
              <p className={styles.text}>
                Learn the full course with other builders. You apply first, and a reviewer reads
                your application.
              </p>
              <Link href="/apply" className={`btn btn-ghost ${styles.choiceLink}`}>
                Apply to the cohort
              </Link>
            </li>
          </ul>
          <p className={styles.text}>
            Applying is optional. Quick Starts stay open to everyone, with no account.
          </p>
        </section>
      </article>
    </QuickStartsShell>
  )
}
