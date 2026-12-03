import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase20SafetyYearEvidence } from '../src/data/phase20-safety-year-evidence.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { assertSafetyGuideCore } from './safety-guide-core.js'

test('ten safety-year articles distinguish official grade examples from safety fitment', async () => {
  const guides = new Map(safetyDecisionGuides.map(guide => [guide.slug, guide]))
  assert.equal(Object.keys(phase20SafetyYearEvidence).length, 10)
  const questions = new Set()
  for (const [slug, evidence] of Object.entries(phase20SafetyYearEvidence)) {
    const guide = guides.get(slug)
    assert.ok(guide?.sources.length >= 2 && guide.rows.length >= 2)
    assert.ok(evidence.question.length > 65 && !questions.has(evidence.question))
    questions.add(evidence.question)
    const rows = [evidence.left, evidence.right].map(([car, generation, id]) => availableComparisonSpecs(car, generation).find(spec => spec.id === id))
    for (const row of rows) {
      assert.ok(row?.grade && row.code && row.source, `${slug}: exact official row`)
      assert.equal(new URL(row.source).protocol, 'https:')
    }
    const cars = await Promise.all([...new Set([evidence.left[0], evidence.right[0]])].map(async car => ({
      ...(await import(`../src/cars/${car}.js`)).default, slug: car,
    })))
    const query = new URLSearchParams({
      left: `${evidence.left[0]}:${evidence.left[1]}`, leftGrade: evidence.left[2],
      right: `${evidence.right[0]}:${evidence.right[1]}`, rightGrade: evidence.right[2],
    })
    assert.deepEqual(parseComparisonQuery(query, cars)?.map(selection => selection.specId), [evidence.left[2], evidence.right[2]])
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assertSafetyGuideCore(html, renderSafetyGuide(guide), slug, `data-phase20-safety-year="${slug}"`)
    assert.ok(html.includes('安全支援の装着を諸元の寸法やグレード名から判定せず'))
    assert.ok(html.includes(evidence.question))
    for (const row of rows) assert.ok(html.includes(row.source.replaceAll('&', '&amp;')), `${slug}: official row linked`)
  }
})
