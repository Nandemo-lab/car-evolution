import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseZSubaruForesterSl2025Specs } from '../src/phase-z-subaru-forester-sl-2025-specs.js'

test('2025 Forester SL EX and non-EX configurations preserve official conditions', () => {
  const rows = phaseZSubaruForesterSl2025Specs['forester:5']
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(row => row.weight), [1750, 1730, 1740, 1640])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [18.4, 18.8, 18.8, 13.6])
  assert.equal(rows[1].tireSize, '225/55R18')
  assert.equal(rows[0].tireSize, '235/50R19')
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'WLTC'))
})
