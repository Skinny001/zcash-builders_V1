import assert from 'node:assert/strict'
import test from 'node:test'
import { QUICK_STARTS, getNextQuickStart, getQuickStart } from './guides.ts'

test('every guide has a unique, URL-safe slug', () => {
  const slugs = QUICK_STARTS.map(guide => guide.slug)
  assert.ok(slugs.length > 0)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('guides are found by slug, and unknown slugs are not', () => {
  assert.equal(getQuickStart(QUICK_STARTS[0].slug), QUICK_STARTS[0])
  assert.equal(getQuickStart('does-not-exist'), undefined)
  assert.equal(getQuickStart('constructor'), undefined)
})

test('the next guide follows the list and stops at the end', () => {
  QUICK_STARTS.forEach((guide, i) => assert.equal(getNextQuickStart(guide.slug), QUICK_STARTS[i + 1]))
  assert.equal(getNextQuickStart('does-not-exist'), undefined)
})

test('prerequisite guides exist and come earlier in the list', () => {
  QUICK_STARTS.forEach((guide, i) => {
    for (const { guide: slug } of guide.prerequisites) {
      if (!slug) continue
      const position = QUICK_STARTS.findIndex(other => other.slug === slug)
      assert.ok(position >= 0 && position < i, `${guide.slug} -> ${slug}`)
    }
  })
})

test('every guide is complete enough to follow', () => {
  for (const guide of QUICK_STARTS) {
    assert.ok(guide.prerequisites.length > 0, guide.slug)
    assert.ok(guide.troubleshooting.length > 0, guide.slug)
    assert.ok(guide.steps.some(step => step.commands && step.output), guide.slug)
    assert.ok(guide.minutes > 0, guide.slug)
    if (guide.tested !== null) {
      assert.match(guide.tested.on, /^\d{4}-\d{2}-\d{2}$/)
      assert.ok(guide.tested.platform, guide.slug)
    }
  }
})

test('commands pin the scaffolder version and stay on regtest', () => {
  for (const guide of QUICK_STARTS) {
    const commands = guide.steps.map(step => step.commands ?? '').join('\n')
    for (const [, version] of commands.matchAll(/create-zcash-app(?:@(\S+))?/g)) {
      assert.equal(version, guide.tool.version, guide.slug)
    }
    assert.doesNotMatch(commands, /mainnet|testnet/i, guide.slug)
    // A placeholder like <ADDRESS> is a redirect in a shell, so use PLAIN_WORDS.
    assert.doesNotMatch(commands, /<[^>]*>/, guide.slug)
  }
})
