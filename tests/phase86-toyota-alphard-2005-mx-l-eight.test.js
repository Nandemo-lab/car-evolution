import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase86ToyotaAlphard2005MxLEightSpecs } from '../src/phase86-toyota-alphard-2005-mx-l-eight-specs.js'
import { phase83Alphard2005MxLLiftAccessGuide } from '../src/data/phase83-alphard-2005-mx-l-lift-access-guide.js'

test('regular MX L eight-seat FF/4WD differs physically from side-lift sevens', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ff, four] = phase86ToyotaAlphard2005MxLEightSpecs['alphard:0']
  assert.deepEqual([ff.code, ff.length, ff.width, ff.height, ff.seats, ff.weight, ff.fuelEconomy],
    ['TA-MNH10W', 4840, 1805, 1935, 8, 1850, { cycle: '10・15', kmPerL: 8.9 }])
  assert.deepEqual([four.code, four.length, four.width, four.height, four.seats, four.weight, four.fuelEconomy],
    ['TA-MNH15W', 4840, 1805, 1935, 8, 1950, { cycle: '10・15', kmPerL: 8.6 }])
  for (const row of [ff, four]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('existing guide explains official seat layout and equal cycle within each drive', async () => {
  const guide = phase83Alphard2005MxLLiftAccessGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('2+2+3') && html.includes('2+3+3'))
  assert.ok(html.includes('1850kg') && html.includes('1950kg') && html.includes('1900kg') && html.includes('2000kg'))
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes('2+3+3'))
})
