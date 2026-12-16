import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseAASubaruCrosstrekGu2024Specs } from '../src/phase-aa-subaru-crosstrek-gu-2024-specs.js'

test('2024 Crosstrek GU grades distinguish 2.0 drivetrain and 2.5 non-EX', () => {
  const rows = phaseAASubaruCrosstrekGu2024Specs['crosstrek:2']
  assert.deepEqual(rows.map(row => row.code), ['5AA-GUD', '5AA-GUE', '5AA-GUF'])
  assert.deepEqual(rows.map(row => row.weight), [1560, 1600, 1660])
  assert.deepEqual(rows.map(row => row.tireSize), ['225/55R18', '225/60R17', '225/55R18'])
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.ok(rows[2].sourceCondition.includes('非EX'))
})
