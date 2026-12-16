import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseXSubaruXv20192020Specs } from '../src/phase-x-subaru-xv-2019-2020-specs.js'

test('2019 e-BOXER 17-inch grade and 2020 1.6 grades remain distinct', () => {
  const rows = phaseXSubaruXv20192020Specs['crosstrek:1']
  assert.deepEqual(rows.map(row => row.weight), [1530, 1410, 1410])
  assert.deepEqual(rows.map(row => row.code), ['5AA-GTE', 'DBA-GT3', 'DBA-GT3'])
  assert.equal(rows[0].tireSize, '225/60R17')
  assert.deepEqual(rows.slice(1).map(row => row.fuelEconomy.kmPerL), [15.8, 15.8])
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
})
