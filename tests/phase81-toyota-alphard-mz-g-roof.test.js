import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase81ToyotaAlphard2005MzGSpecs } from '../src/phase81-toyota-alphard-2005-mz-g-specs.js'
import { phase81Alphard2005MzGRoofSafetyGuide } from '../src/data/phase81-alphard-2005-mz-g-roof-safety-guide.js'

test('2005 Toyota MZ and MZ G FF seven-seat rows have distinct verified weights', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [mz, g] = phase81ToyotaAlphard2005MzGSpecs['alphard:0']
  assert.deepEqual([mz.code, mz.length, mz.width, mz.height, mz.turningRadius, mz.seats, mz.weight, mz.fuelEconomy],
    ['TA-MNH10W', 4840, 1805, 1935, 5.6, 7, 1860, { cycle: '10・15', kmPerL: 8.9 }])
  assert.deepEqual([g.code, g.length, g.width, g.height, g.turningRadius, g.seats, g.weight, g.fuelEconomy],
    ['TA-MNH10W', 4840, 1805, 1935, 5.6, 7, 1910, { cycle: '10・15', kmPerL: 8.9 }])
  for (const row of [mz, g]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('MZ G guide separates measured cabin height and truly different equipment', async () => {
  const guide = phase81Alphard2005MzGRoofSafetyGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('1390mm') && html.includes('1355mm') && html.includes('トラクションコントロール'))
  assert.ok(guide.decision.includes('両方標準'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
