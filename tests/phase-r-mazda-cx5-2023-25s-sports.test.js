import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRMazdaCx5202325sSportsSpecs } from '../src/phase-r-mazda-cx5-2023-25s-sports-specs.js'

test('2023 25S Sports Appearance holds the gasoline grade-specific FF/AWD values', () => {
  const [ff, awd] = phaseRMazdaCx5202325sSportsSpecs['cx-5:0']
  assert.deepEqual([ff.code, awd.code], ['6BA-KF5P', '6BA-KF5P'])
  assert.deepEqual([ff.weight, awd.weight], [1590, 1650])
  assert.deepEqual([ff.fuelEconomy.kmPerL, awd.fuelEconomy.kmPerL], [13.8, 13.0])
  assert.match(ff.powertrain, /SKYACTIV-G 2\.5/)
  for (const row of [ff, awd]) {
    const previous = availableComparisonSpecs('cx-5', 0)
    assert.ok(previous.filter(candidate => candidate.id === row.id).length <= 1)
    assert.equal(previous.some(candidate => candidate.id !== row.id && candidate.sourceTableColumn === row.sourceTableColumn), false)
    assert.match(row.equipmentSource, /specification_202210\.pdf#page=6/)
  }
})
