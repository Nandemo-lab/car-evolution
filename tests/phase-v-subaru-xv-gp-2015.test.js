import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseVSubaruXvGp2015Specs } from '../src/phase-v-subaru-xv-gp-2015-specs.js'

test('2015 and 2016 GP XV grade differences use distinct official rows', () => {
  const rows = phaseVSubaruXvGp2015Specs['crosstrek:0']
  assert.deepEqual(rows.map(row => row.weight), [1390, 1400, 1520])
  assert.deepEqual(rows.map(row => row.code), ['DBA-GP7', 'DBA-GP7', 'DAA-GPE'])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [16.2, 16.2, 20.4])
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
})
