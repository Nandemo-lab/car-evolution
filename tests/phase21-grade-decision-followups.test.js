import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase21GradeDecisionFollowups } from '../src/data/phase21-grade-decision-followups.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

test('ten additional grade pages retain unique purchase checks with exact official comparison handoff', async () => {
  const guides = new Map(gradeDecisionGuides.map(guide => [guide.slug, guide]))
  const judgments = new Set()
  assert.equal(Object.keys(phase21GradeDecisionFollowups).length, 10)
  for (const [slug, item] of Object.entries(phase21GradeDecisionFollowups)) {
    const guide = guides.get(slug)
    assert.equal(guide?.car, item.car, `${slug}: existing grade topic`)
    assert.ok(item.decision.length >= 60 && item.estimate.length >= 60 && !judgments.has(item.decision))
    judgments.add(item.decision)
    const specs = item.ids.map(id => availableComparisonSpecs(item.car, item.generation).find(spec => spec.id === id))
    for (const spec of specs) {
      assert.ok(spec?.grade && spec.code && spec.source, `${slug}: official grade`)
      assert.equal(new URL(spec.source).protocol, 'https:')
    }
    const car = { ...(await import(`../src/cars/${item.car}.js`)).default, slug: item.car }
    const query = new URLSearchParams({ left: `${item.car}:${item.generation}`, leftGrade: item.ids[0], right: `${item.car}:${item.generation}`, rightGrade: item.ids[1] })
    assert.deepEqual(parseComparisonQuery(query, [car])?.map(selection => selection.specId), item.ids)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.title) && html.includes(guide.answer), `${slug}: existing article preserved`)
    assert.ok(html.includes(`data-phase21-grade-decision="${slug}"`))
    assert.ok(html.includes(item.decision) && html.includes(item.estimate))
    assert.ok(html.indexOf(item.estimate) < html.indexOf('<footer class="guide-footer">'))
    for (const spec of specs) assert.ok(html.includes(spec.source.replaceAll('&', '&amp;')), `${slug}: grade source linked`)
  }
})
