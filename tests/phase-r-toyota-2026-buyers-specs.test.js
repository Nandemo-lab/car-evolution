import test from 'node:test'
import assert from 'node:assert/strict'
import corollaCross from '../src/cars/corolla-cross.js'
import noah from '../src/cars/noah.js'
import yaris from '../src/cars/yaris.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRToyota2026BuyersSpecs } from '../src/phase-r-toyota-2026-buyers-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('ten 2026 Toyota grade sources preserve SUV body, minivan drive and Yaris transmission', () => {
  const expected = {
    'corolla-cross:0': [[10163993, 1500, 23.3], [10163995, 1400, 26.4], [10163997, 1490, 24.6],
      [10164003, 1390, 26.4], [10164005, 1480, 24.6]],
    'noah:3': [[10162894, 1720, 21.8], [10162898, 1690, 21.9]],
    'yaris:3': [[10162237, 1030, 19.7], [10162239, 1140, 18.0], [10162240, 1010, 19.0]],
  }
  const cars = { 'corolla-cross': corollaCross, noah, yaris }
  for (const [key, values] of Object.entries(expected)) {
    const [slug, indexText] = key.split(':')
    const index = Number(indexText)
    const rows = phaseRToyota2026BuyersSpecs[key]
    assert.deepEqual(rows.map(row => [Number(row.source.match(/\/(\d+)\/$/)[1]), row.weight, row.fuelEconomy.kmPerL]), values)
    const available = availableComparisonSpecs(slug, index)
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, cars[slug].generations[index], `${key}:${row.id}`), [])
      assert.equal(available.filter(spec => spec.id === row.id).length, 1)
      assert.equal(available.filter(spec => spec.source === row.source).length, 1)
    }
  }
  const suv = phaseRToyota2026BuyersSpecs['corolla-cross:0']
  assert.deepEqual(suv.map(row => row.height), [1600, 1620, 1620, 1620, 1620])
  const mt = phaseRToyota2026BuyersSpecs['yaris:3'].find(row => row.grade.includes('6MT'))
  assert.equal(mt.weight, 1010)
  assert.notEqual(mt.weight, phaseRToyota2026BuyersSpecs['yaris:3'][0].weight)
})
