import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase83ToyotaAlphard2005MxLLiftSpecs } from '../src/phase83-toyota-alphard-2005-mx-l-lift-specs.js'
import { phase83Alphard2005MxLLiftAccessGuide } from '../src/data/phase83-alphard-2005-mx-l-lift-access-guide.js'

test('2005 MX L side-lift records preserve each drive, weight and seven-seat condition', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ff, four] = phase83ToyotaAlphard2005MxLLiftSpecs['alphard:0']
  assert.deepEqual([ff.code, ff.length, ff.width, ff.height, ff.turningRadius, ff.seats, ff.weight, ff.fuelEconomy],
    ['TA-MNH10W', 4840, 1805, 1935, 5.6, 7, 1900, { cycle: '10・15', kmPerL: 8.9 }])
  assert.deepEqual([four.code, four.length, four.width, four.height, four.turningRadius, four.seats, four.weight, four.fuelEconomy],
    ['TA-MNH15W', 4840, 1805, 1935, 5.6, 7, 2000, { cycle: '10・15', kmPerL: 8.6 }])
  for (const row of [ff, four]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('2005 MX L lift guide explains seat, model-year and loading decisions', async () => {
  const guide = phase83Alphard2005MxLLiftAccessGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('1900kg') && html.includes('2000kg') && html.includes('1850kg') && html.includes('1950kg'))
  assert.ok(html.includes('2002年') && html.includes('横余白') && html.includes('プレミアム'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
