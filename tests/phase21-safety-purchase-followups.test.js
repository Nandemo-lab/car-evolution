import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase21SafetyPurchaseFollowups } from '../src/data/phase21-safety-purchase-followups.js'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { assertSafetyGuideCore } from './safety-guide-core.js'

test('sixteen previously untouched safety guides give distinct contract and cost decisions', () => {
  const entries = Object.entries(phase21SafetyPurchaseFollowups)
  assert.equal(entries.length, 16)
  assert.equal(new Set(entries.map(([, value]) => value.heading)).size, entries.length)
  for (const [slug, followup] of entries) {
    const guide = safetyDecisionGuides.find(item => item.slug === slug)
    assert.ok(guide, `${slug}: existing guide missing`)
    const source = guide.sources[followup.sourceIndex]
    assert.match(source[1], /^https:\/\//)
    assert.ok(followup.text.length > 120, `${slug}: needs a substantive purchase condition`)
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assertSafetyGuideCore(html, renderSafetyGuide(guide), slug, `data-phase21-safety-purchase="${slug}"`)
    assert.ok(html.includes(`data-phase21-safety-purchase="${slug}"`))
    assert.ok(html.includes(source[1]))
    assert.ok(html.includes('/used-car-estimate-compare.html'))
    assert.ok(html.includes('運転支援の作動を危険な方法で試さない'))
  }
})
