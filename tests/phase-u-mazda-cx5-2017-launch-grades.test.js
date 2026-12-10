import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseUMazdaCx52017LaunchGrades } from '../src/phase-u-mazda-cx5-2017-launch-grades.js'

test('eight missing initial KF grades retain the manufacturer 2017 price and JC08 conditions', () => {
  const rows = phaseUMazdaCx52017LaunchGrades['cx-5:0']
  assert.equal(rows.length, 8)
  assert.deepEqual(rows.map(row => row.priceAtReleaseYen),
    [2689200, 2916000, 2986200, 3213000, 3002400, 3229200, 3299400, 3526200])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL),
    [16.0, 14.6, 14.8, 14.6, 18.0, 17.6, 18.0, 17.2])
  const registered = availableComparisonSpecs('cx-5', 0)
  assert.equal(registered.length, new Set(registered.map(row => row.id)).size)
  for (const row of rows) {
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.match(row.source, /newsroom\.mazda\.com.*161215a\.pdf#page=1/)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    assert.equal(registered.filter(candidate => candidate.sourceTableColumn === row.sourceTableColumn).length, 1)
  }
  assert.equal(rows[5].sourceCondition.includes('17.2km/Lと区別'), true)
  assert.equal(rows[7].sourceCondition.includes('17.6km/Lとは区別'), true)
})
