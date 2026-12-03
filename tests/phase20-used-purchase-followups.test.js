import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import { phase20UsedPurchaseFollowups } from '../src/data/phase20-used-purchase-followups.js'

test('thirteen existing used-car pages retain a distinct source-backed purchase and replacement handoff', async () => {
  const headings = new Set()
  assert.equal(Object.keys(phase20UsedPurchaseFollowups).length, 13)
  for (const [slug, item] of Object.entries(phase20UsedPurchaseFollowups)) {
    assert.ok(item.heading.length > 20 && !headings.has(item.heading))
    headings.add(item.heading)
    assert.ok(item.inspection.length >= 65 && item.budget.length >= 65 && item.ownership.length >= 80)
    const specs = [item.left, item.right].map(([car, generation, id]) => availableComparisonSpecs(car, generation).find(spec => spec.id === id))
    for (const spec of specs) {
      assert.ok(spec?.grade && spec.code && spec.source, `${slug}: official dated grade`)
      assert.equal(new URL(spec.source).protocol, 'https:')
    }
    const cars = await Promise.all([...new Set([item.left[0], item.right[0]])].map(async car => ({
      ...(await import(`../src/cars/${car}.js`)).default, slug: car,
    })))
    const query = new URLSearchParams({
      left: `${item.left[0]}:${item.left[1]}`, leftGrade: item.left[2],
      right: `${item.right[0]}:${item.right[1]}`, rightGrade: item.right[2],
    })
    assert.deepEqual(parseComparisonQuery(query, cars)?.map(selection => selection.specId), [item.left[2], item.right[2]])
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-phase20-used-followup="${slug}"`))
    assert.ok(html.includes(item.inspection) && html.includes(item.budget) && html.includes(item.ownership))
    assert.ok(html.indexOf(item.heading) < html.indexOf('<footer'))
    assert.ok(html.includes('/used-car-estimate-compare.html?spec='))
    assert.ok(html.includes('/trade-in-vs-separate-sale.html'))
    for (const spec of specs) assert.ok(html.includes(spec.source), `${slug}: official source linked`)
  }
})
