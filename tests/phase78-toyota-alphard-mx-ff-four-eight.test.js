import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase78ToyotaAlphard2002MxFfFourEightSpecs } from '../src/phase78-toyota-alphard-2002-mx-ff-four-eight-specs.js'
import { phase78AlphardMxFfFourEightParkingGuide } from '../src/data/phase78-alphard-mx-ff-four-eight-parking-guide.js'

test('Toyota MX 2002 FF and 4WD eight-seat records are individually unique', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ff, four] = phase78ToyotaAlphard2002MxFfFourEightSpecs['alphard:0']
  assert.deepEqual([ff.code, ff.length, ff.width, ff.height, ff.turningRadius, ff.seats, ff.weight, ff.fuelEconomy],
    ['TA-MNH10W', 4800, 1805, 1935, 5.6, 8, 1840, { cycle: '10・15', kmPerL: 8.9 }])
  assert.deepEqual([four.code, four.length, four.width, four.height, four.turningRadius, four.seats, four.weight, four.fuelEconomy],
    ['TA-MNH15W', 4800, 1805, 1935, 5.8, 8, 1940, { cycle: '10・15', kmPerL: 8.6 }])
  for (const row of [ff, four]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
  assert.equal(all.find(row => row.source.endsWith('/1011160/')).fuelEconomy.kmPerL, 8.9)
  assert.equal(all.find(row => row.source.endsWith('/1011190/')).fuelEconomy.kmPerL, 8.6)
})

test('MX FF/4WD guide and existing MZ seat guide cite verified fuel', async () => {
  const guide = phase78AlphardMxFfFourEightParkingGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('プレミアム') && html.includes('5.6m') && html.includes('5.8m'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
  const existing = await readFile(new URL('../alphard-10-2002-mz-seven-eight-seat-layout.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('10・15 8.9 km/L'))
})
