import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2026 STEP WGN AIR gasoline FF stays separate from its e:HEV comparator', () => {
  const rows = availableComparisonSpecs('stepwgn', 5)
  const air = rows.filter(row => row.id === 'honda-202610-stepwgn-air-gas-ff-seven-phase-q')
  assert.equal(air.length, 1)
  assert.equal(air[0].weight, 1710)
  assert.deepEqual(air[0].fuelEconomy, { cycle: 'WLTC', kmPerL: 13.2 })
  assert.equal(air[0].code, '5BA-RP6')
  const hybrid = rows.find(row => row.id === 'honda-202610-stepwgn-ehev-air-ex-ff-seven-phase-o')
  assert.ok(hybrid, 'existing e:HEV AIR EX comparator remains available')
  assert.equal(hybrid.code, '6AA-RP8')
  assert.equal(hybrid.fuelEconomy.kmPerL, 19.8)
  assert.equal(rows.filter(row => row.grade.startsWith('2026年10月 AIR・1.5Lガソリン・FF・7人乗り')).length, 1)
})
