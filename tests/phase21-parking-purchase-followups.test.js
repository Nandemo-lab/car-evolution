import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase19ParkingSeatGuides } from '../src/data/phase19-parking-seat-guides.js'
import { phase21ParkingPurchaseFollowups } from '../src/data/phase21-parking-purchase-followups.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

test('ten existing parking and seating pages retain distinct purchase choices and exact estimate handoffs', async () => {
  const guides = new Map(phase19ParkingSeatGuides.map(guide => [guide.slug, guide]))
  const headings = new Set()
  assert.equal(Object.keys(phase21ParkingPurchaseFollowups).length, 10)
  for (const [slug, item] of Object.entries(phase21ParkingPurchaseFollowups)) {
    const guide = guides.get(slug)
    assert.ok(guide, `${slug}: existing official specification comparison`)
    assert.ok(item.use.length >= 65 && item.quote.length >= 65 && !headings.has(item.heading))
    headings.add(item.heading)
    const left = availableComparisonSpecs(guide.car, guide.generation).find(spec => spec.id === guide.left)
    const right = availableComparisonSpecs(guide.car, guide.generation).find(spec => spec.id === guide.right)
    assert.ok(left?.source && right?.source && left.code && right.code)
    const car = { ...(await import(`../src/cars/${guide.car}.js`)).default, slug: guide.car }
    const query = new URLSearchParams({ left: `${guide.car}:${guide.generation}`, leftGrade: guide.left, right: `${guide.car}:${guide.generation}`, rightGrade: guide.right })
    assert.deepEqual(parseComparisonQuery(query, [car])?.map(selection => selection.specId), [guide.left, guide.right])
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(item.use) && html.includes(item.quote))
    assert.ok(html.includes(`data-phase21-parking-purchase="${slug}"`))
    for (const id of [guide.left, guide.right]) assert.ok(html.includes(`spec=${encodeURIComponent(`${guide.car}:${guide.generation}:${id}`)}`), `${slug}: estimate keeps exact grade`)
    assert.ok(html.indexOf(item.heading) < html.indexOf('<footer class="guide-footer">'))
  }
})
