import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseABSubaruForesterSk2021Specs } from '../src/phase-ab-subaru-forester-sk-2021-specs.js'

test('2021 Forester facelift grades preserve hybrid and turbo split', () => {
  const rows = phaseABSubaruForesterSk2021Specs['forester:4']
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(row => row.weight), [1620, 1630, 1640, 1570])
  assert.deepEqual(rows.map(row => row.code), ['5AA-SKE', '5AA-SKE', '5AA-SKE', '4BA-SK5'])
  assert.equal(new Set(rows.map(row => row.source)).size, 4)
  assert.ok(rows.every(row => row.sourceCondition.includes('2021年9月')))
})
