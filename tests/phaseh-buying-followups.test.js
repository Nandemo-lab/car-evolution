import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

const improved = [
  'forester-sl-2025-vs-2026-shev-ac-outlet',
  'delica-d5-2019-vs-2026-sawc-snow-safety',
  'tanto-la650-2022-vs-2026-smart-assist-crossroad',
  'elgrand-e52-vip-four-vs-seven-seat-used',
  'crosstrek-gu-2023-mild-vs-2024-strong-hev-cargo',
  'wagonr-smile-2021-vs-2024-brake-hold-grade',
  'kicks-p15-2020-vs-2022-epower-motor-ff',
  'cx5-kf-2018-g25t-vs-d22-fuel-maintenance',
  'roox-b4-2020-vs-2023-comfort-pack-rear',
  'vellfire-20-2008-24x-lift-seven-vs-eight',
]

test('ten different manufacturer-backed decisions add durable car-specific checks', async () => {
  assert.equal(new Set(improved).size, 10)
  const headings = new Set(), destinations = new Set()
  for (const slug of improved) {
    const guide = gradeDecisionGuides.find(item => item.slug === slug)
    const followup = familyPurchaseFollowup[slug]
    assert.ok(guide?.sources.length >= 2, `${slug}: official evidence`)
    assert.ok(followup?.body.length > 110 && !headings.has(followup.heading), `${slug}: distinct decision`)
    headings.add(followup.heading)
    destinations.add(followup.href)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.equal(html.split(`data-family-followup="${slug}"`).length, 2, `${slug}: one section`)
    assert.ok(html.includes(followup.body) && html.includes(`href="${followup.href}"`), slug)
    for (const [, source] of guide.sources) assert.ok(html.includes(source), `${slug}: original official source`)
    await access(new URL(`..${followup.href}`, import.meta.url))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
  }
  assert.ok(destinations.size >= 5, 'different follow-up decisions have distinct destinations')
})

test('the mobile preview checks representative revised pages at all three widths', async () => {
  const script = await readFile(new URL('../scripts/mobile-visual-gate.mjs', import.meta.url), 'utf8')
  for (const slug of [improved[0], improved[3], improved[6], improved[9]]) {
    assert.ok(script.includes(`'/${slug}.html'`), slug)
  }
  assert.ok(script.includes('const widths = [375, 390, 430]'))
})
