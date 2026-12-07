import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseUSubaruXvGpGradeSpecs } from '../src/phase-u-subaru-xv-gp-grade-specs.js'

test('GP XV grade and facelift retain independent mass and JC08 conditions', () => {
  const rows = phaseUSubaruXvGpGradeSpecs['crosstrek:0']
  assert.deepEqual(rows.map(row => row.weight), [1380, 1390, 1430, 1410, 1510])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [15.8, 15.8, 16.0, 16.2, 20.4])
  assert.deepEqual(rows.map(row => row.code), ['DBA-GP7', 'DBA-GP7', 'DBA-GP7', 'DBA-GP7', 'DAA-GPE'])
  const previous = availableComparisonSpecs('crosstrek', 0)
  for (const row of rows) {
    assert.ok(previous.filter(entry => entry.id === row.id).length <= 1)
    assert.equal(previous.some(entry => entry.id !== row.id && entry.source === row.source && entry.grade === row.grade), false)
  }
})
