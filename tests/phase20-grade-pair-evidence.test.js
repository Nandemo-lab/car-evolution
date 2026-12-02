import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase20GradePairEvidence } from '../src/data/phase20-grade-pair-evidence.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

test('ten existing grade decisions retain their article while handing off exact official specifications', async () => {
  const guides = new Map(gradeDecisionGuides.map(guide => [guide.slug, guide]))
  const decisions = new Set()
  assert.equal(Object.keys(phase20GradePairEvidence).length, 10)
  for (const [slug, { generation, ids, decision }] of Object.entries(phase20GradePairEvidence)) {
    const guide = guides.get(slug)
    assert.ok(guide, `${slug}: published guide`)
    assert.equal(ids.length, 2)
    assert.ok(decision.length > 55 && !decisions.has(decision), `${slug}: unique practical decision`)
    decisions.add(decision)
    const rows = ids.map(id => availableComparisonSpecs(guide.car, generation).find(row => row.id === id))
    rows.forEach(row => {
      assert.ok(row?.code && row?.grade && row?.source, `${slug}: dated grade and official source`)
      assert.equal(new URL(row.source).protocol, 'https:')
    })
    const car = { ...(await import(`../src/cars/${guide.car}.js`)).default, slug: guide.car }
    const query = new URLSearchParams({
      left: `${guide.car}:${generation}`, leftGrade: ids[0],
      right: `${guide.car}:${generation}`, rightGrade: ids[1],
    })
    assert.deepEqual(parseComparisonQuery(query, [car])?.map(selection => selection.specId), ids, `${slug}: handoff to exact two grades`)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.title) && html.includes(guide.answer), `${slug}: original context retained`)
    assert.ok(html.includes(`data-phase20-grade-pair="${slug}"`))
    assert.ok(html.includes(decision) && html.indexOf(decision) < html.indexOf('<footer class="guide-footer">'))
    for (const row of rows) assert.ok(html.includes(row.source), `${slug}: individual source linked`)
  }
})
