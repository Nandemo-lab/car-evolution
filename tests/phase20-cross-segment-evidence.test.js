import test from 'node:test'
import assert from 'node:assert/strict'
import { crossSegmentGuides } from '../src/data/cross-segment-guides.js'
import { phase20CrossSegmentEvidence } from '../src/data/phase20-cross-segment-evidence.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import { renderCrossGuide } from '../scripts/render-cross-segment-guides.mjs'

const selected = Object.entries(phase20CrossSegmentEvidence)
const guides = new Map(crossSegmentGuides.map(guide => [guide.slug, guide]))

test('eleven preexisting cross-model decisions use two distinct official grade rows and preserve their own next question', async () => {
  assert.equal(selected.length, 11)
  const questions = new Set()
  for (const [slug, { ids, question }] of selected) {
    const guide = guides.get(slug)
    assert.ok(guide, `${slug}: existing guide`)
    assert.equal(ids.length, 2)
    assert.ok(question.length > 55)
    assert.ok(!questions.has(question), `${slug}: generic duplicated decision`)
    questions.add(question)
    const rows = guide.cars.map((car, index) => availableComparisonSpecs(car.slug, car.generation).find(row => row.id === ids[index]))
    for (const row of rows) {
      assert.ok(row?.grade && row?.code && row?.source, `${slug}: exact source-backed grade`)
      assert.equal(new URL(row.source).protocol, 'https:')
      assert.ok(Number.isInteger(row.seats) && row.seats > 0)
    }
    const html = await renderCrossGuide(guide)
    assert.match(html, /data-phase20-exact-grades/)
    assert.ok(html.includes(encodeURIComponent(ids[0])) && html.includes(encodeURIComponent(ids[1])), `${slug}: exact pair handoff`)
    const cars = await Promise.all(guide.cars.map(async item => ({
      ...(await import(`../src/cars/${item.slug}.js`)).default, slug: item.slug,
    })))
    const query = new URLSearchParams({
      left: `${guide.cars[0].slug}:${guide.cars[0].generation}`, leftGrade: ids[0],
      right: `${guide.cars[1].slug}:${guide.cars[1].generation}`, rightGrade: ids[1],
    })
    const restored = parseComparisonQuery(query, cars)
    assert.deepEqual(restored?.map(item => item.specId), ids, `${slug}: comparison restores both selected grades`)
    for (const row of rows) assert.ok(html.includes(row.source), `${slug}: manufacturer row linked`)
    assert.ok(html.includes(question), `${slug}: decision belongs to this page`)
  }
})

test('2022 Voxy and Step WGN gasoline FF grades keep fuel example conditional on official WLTC values', async () => {
  const slug = 'voxy90-stepwgn-rp6-2022-purchase-choice'
  const { ids, fuelScenario } = phase20CrossSegmentEvidence[slug]
  assert.deepEqual(ids, ['representative', 'honda-202205-stepwgn-air-gas-ff-seven'])
  assert.deepEqual(fuelScenario, { distanceKm: 10000, yenPerLitre: 170 })
  const html = await renderCrossGuide(guides.get(slug))
  assert.match(html, /2022年1月 S-G ガソリン 2WD・7人乗り/)
  assert.match(html, /2022年5月 STEP WGN AIR 1\.5L ガソリン・FF・7人乗り/)
  assert.match(html, /15\.0 km\/L（WLTC）/)
  assert.match(html, /13\.9 km\/L（WLTC）/)
  assert.match(html, /約113,333円、右が約122,302円、差は約8,969円/)
  assert.match(html, /実際の購入総額を入力/)
})
