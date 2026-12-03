import test from 'node:test'
import assert from 'node:assert/strict'
import forester from '../src/cars/forester.js'
import { phase32SubaruForester2024Specs } from '../src/phase32-subaru-forester-2024-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const rows = phase32SubaruForester2024Specs['forester:4']
const car = { ...forester, slug: 'forester' }

test('five individual 2024 Subaru Forester columns are unique standard variants', () => {
  assert.equal(rows.length, 5)
  assert.deepEqual(rows.map(spec => [spec.code, spec.height, spec.weight]), [
    ['5AA-SKE', 1715, 1620], ['5AA-SKE', 1730, 1630],
    ['5AA-SKE', 1715, 1640], ['5AA-SKE', 1730, 1640], ['4BA-SK5', 1715, 1570],
  ])
  assert.equal(new Set(rows.map(spec => spec.sourceColumn)).size, 5)
  assert.ok(rows.every(spec => spec.sourceCondition.includes('標準装備値')))
  const all = availableComparisonSpecs('forester', 4)
  for (const spec of rows) {
    assert.deepEqual(validateExactSpec(spec, car.generations[4], `forester:4:${spec.id}`), [])
    assert.ok(all.some(candidate => candidate.id === spec.id))
  }
})

test('e-BOXER and turbo remain distinct, while same-cycle fuel comparison is valid', () => {
  const touring = rows[0]
  const sport = rows[4]
  assert.deepEqual(comparableFuelEconomy(touring, sport), { cycle: 'WLTC', difference: 0.4 })
  assert.notEqual(touring.powertrain, sport.powertrain)
  const selection = spec => ({ car, generation: car.generations[4], index: 4, specId: spec.id })
  const query = comparisonQuery(selection(touring), selection(sport))
  assert.deepEqual(parseComparisonQuery(query, [car]).map(item => item.specId), [touring.id, sport.id])
})
