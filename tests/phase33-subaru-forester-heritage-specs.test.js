import test from 'node:test'
import assert from 'node:assert/strict'
import forester from '../src/cars/forester.js'
import { phase33SubaruForesterHeritageSpecs } from '../src/phase33-subaru-forester-heritage-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const car = { ...forester, slug: 'forester' }

test('six individual older Subaru catalog grades cover SF, SG and SH without duplicate configurations', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(phase33SubaruForesterHeritageSpecs).map(([key, rows]) => [key, rows.length])),
    { 'forester:0': 2, 'forester:1': 2, 'forester:2': 2 })
  for (const [key, rows] of Object.entries(phase33SubaruForesterHeritageSpecs)) {
    const index = Number(key.split(':')[1])
    const all = availableComparisonSpecs('forester', index)
    const fingerprints = all.map(spec => [spec.code, spec.length, spec.width, spec.height,
      spec.weight, spec.powertrain].join('|'))
    assert.equal(new Set(fingerprints).size, all.length, `${key}: duplicated measured configuration`)
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[index], `${key}:${row.id}`), [])
      assert.ok(all.some(spec => spec.id === row.id))
      assert.equal(row.fuelEconomy, undefined)
    }
  }
})

test('historical turbo and transmission grade choices persist in comparison links', () => {
  const old = phase33SubaruForesterHeritageSpecs['forester:0'][1]
  const next = phase33SubaruForesterHeritageSpecs['forester:1'][1]
  const select = (spec, index) => ({ car, generation: car.generations[index], index, specId: spec.id })
  const query = comparisonQuery(select(old, 0), select(next, 1))
  assert.deepEqual(parseComparisonQuery(query, [car]).map(row => row.specId), [old.id, next.id])
  assert.equal(old.powertrain.includes('ターボ・5MT'), true)
  assert.equal(next.powertrain.includes('ガソリン・4AT'), true)
})
