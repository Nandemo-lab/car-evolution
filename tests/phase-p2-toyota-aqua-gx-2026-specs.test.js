import test from 'node:test'
import assert from 'node:assert/strict'
import aqua from '../src/cars/aqua.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseP2ToyotaAquaGx2026Specs } from '../src/phase-p2-toyota-aqua-gx-2026-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 Aqua G/X retain model-code change, grade weight and exact WLTC records', () => {
  const rows = phaseP2ToyotaAquaGx2026Specs['aqua:1']
  const available = availableComparisonSpecs('aqua', 1)
  assert.equal(rows.length, 4)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, aqua.generations[1], `aqua:1:${row.id}`), [])
    assert.equal(available.filter(spec => spec.source === row.source).length, 1)
    assert.match(row.code, /^6AA-MXPK(?:13|18)$/)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
  }
  assert.deepEqual(rows.map(row => [row.drive, row.height, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', 1485, 1130, 33.6], ['E-Four', 1505, 1220, 30.0],
    ['FF', 1485, 1120, 34.3], ['E-Four', 1505, 1220, 30.0],
  ])
})
