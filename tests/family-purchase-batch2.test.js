import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

const improved = [
  'freed-gt-2024-crosstar-slope-vs-lift-up-seat',
  'nbox-jf5-2023-vs-2026-custom-face-lamps',
  'move-la850-2025-l-vs-x-slide-door',
  'delica-mini-ba-2025-2wd-4wd-five-modes',
  'prius-phv-2017-four-vs-2019-five-seat-used',
  'yaris-2020-g-15-six-mt-vs-cvt-used',
  'roomy-2016-vs-2020-welcome-slide-usb-family',
  'cx5-kf-2017-feb-vs-aug-safety-standard',
]

test('eight different buying situations preserve their official source and a concrete follow-up', async () => {
  const headings = new Set()
  const destinations = new Set()
  for (const slug of improved) {
    const guide = gradeDecisionGuides.find(item => item.slug === slug)
    const followup = familyPurchaseFollowup[slug]
    assert.ok(guide?.sources.length >= 2, `${slug}: manufacturer sources`)
    assert.ok(followup?.body.length > 100, `${slug}: practical decision`)
    assert.ok(!headings.has(followup.heading), `${slug}: distinct decision`)
    headings.add(followup.heading)
    destinations.add(followup.href)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.equal(html.split(`data-family-followup="${slug}"`).length, 2, `${slug}: one durable section`)
    assert.ok(html.includes(followup.body) && html.includes(`href="${followup.href}"`), slug)
    for (const [, source] of guide.sources) assert.ok(html.includes(source), `${slug}: source preserved`)
    await access(new URL(`..${followup.href}`, import.meta.url))
  }
  assert.ok(destinations.size >= 5, 'links serve different next decisions')
})
