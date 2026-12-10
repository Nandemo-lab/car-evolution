import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseRMazdaCx52023XdUpperTrimsSpecs, phaseRMazdaCx52023PracticalTrimsSpecs } from '../src/phase-r-mazda-cx5-2023-xd-upper-trims-specs.js'

test('Mazda diesel upper trims share existing Proactive measured columns and are not duplicated', () => {
  const rows = phaseRMazdaCx52023XdUpperTrimsSpecs['cx-5:0']
  assert.equal(rows.length, 0)
})

test('Mazda Field Journey is AWD on standard 17-inch all-season tires', () => {
  const rows = phaseRMazdaCx52023PracticalTrimsSpecs['cx-5:0']
  assert.equal(rows.length, 2)
  assert.equal(new Set(rows.map(row => row.id)).size, 2)
  const fields = rows.filter(row => row.grade.includes('Field Journey'))
  assert.equal(fields.length, 2)
  assert.ok(fields.every(row => row.drive === '4WD' && row.tireSize === '225/65R17'))
  assert.deepEqual(fields.map(row => row.weight), [1600, 1690])
  assert.ok(rows.every(row => row.source.includes('mazda.co.jp') && row.sourceCondition.includes('2023年5月')))
})
