import test from 'node:test'
import assert from 'node:assert/strict'
import yaris from '../src/cars/yaris.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phaseP2ToyotaYarisHybridX2026Specs } from '../src/phase-p2-toyota-yaris-hybrid-x-2026-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 Yaris Hybrid X drive-specific source rows preserve measured height and WLTC difference', () => {
  const rows = phaseP2ToyotaYarisHybridX2026Specs['yaris:3']
  const available = availableComparisonSpecs('yaris', 3)
  assert.equal(rows.length, 2)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, yaris.generations[3], `yaris:3:${row.id}`), [])
    assert.equal(available.filter(spec => spec.source === row.source).length, 1)
  }
  assert.equal(rows[0].code, '6AA-MXPH14')
  assert.equal(rows[1].code, '6AA-MXPH17')
  assert.deepEqual(rows.map(row => [row.drive, row.height, row.turningRadius, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', 1495, 4.8, 1050, 36.0],
    ['E-Four', 1510, 5.1, 1160, 30.2],
  ])
  assert.equal(comparableFuelEconomy(rows[0], rows[1])?.difference, 5.8)
})
