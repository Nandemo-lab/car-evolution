import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSMazdaCx52021FaceliftSpecs as specs } from '../src/phase-s-mazda-cx5-2021-facelift-specs.js'

test('2021 CX-5 separates tire and drivetrain columns in the facelift sheet', () => {
  const rows = specs['cx-5:0']
  assert.deepEqual(rows.map(row => row.weight), [1540, 1600, 1590, 1650, 1630, 1690])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [14.6, 14.0, 13.8, 13.0, 17.4, 16.6])
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, rows.length)
  const previous = availableComparisonSpecs('cx-5', 0)
  for (const row of rows) {
    assert.ok(previous.filter(entry => entry.id === row.id).length <= 1)
    assert.equal(previous.some(entry => entry.id !== row.id && entry.sourceTableColumn === row.sourceTableColumn), false)
  }
})
