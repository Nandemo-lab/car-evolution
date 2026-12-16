import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseTMazdaCx52018RemainingSpecs } from '../src/phase-t-mazda-cx5-2018-remaining-specs.js'

test('five absent 2018 CX-5 columns preserve factory engine, drive and WLTC conditions', () => {
  const rows = phaseTMazdaCx52018RemainingSpecs['cx-5:0']
  assert.equal(rows.length, 5)
  assert.deepEqual(rows.map(row => [row.code, row.drive, row.fuelEconomy.kmPerL]), [
    ['6BA-KFEP', 'FF', 14.6], ['6BA-KF5P', 'FF', 13.8],
    ['6BA-KF5P', '4WD', 13.0], ['3DA-KF2P', 'FF', 17.4],
    ['3DA-KF2P', '4WD', 16.6],
  ])
  assert.equal(rows[0].weight, 1550)
  assert.deepEqual(rows.map(row => row.priceAtReleaseYen), [2802600, 3018600, 2797200, 2883600, 3110400])
  assert.ok(rows.slice(1).every(row => row.weight === undefined))
  const registered = availableComparisonSpecs('cx-5', 0)
  const ids = new Set(registered.map(row => row.id))
  assert.equal(ids.size, registered.length)
  for (const row of rows) {
    assert.ok(registered.some(candidate => candidate.id === row.id))
    assert.equal(registered.filter(candidate => candidate.sourceTableColumn === row.sourceTableColumn).length, 1)
    assert.match(row.source, /mazda\.co\.jp.*201810\.pdf#page=1/)
  }
})
