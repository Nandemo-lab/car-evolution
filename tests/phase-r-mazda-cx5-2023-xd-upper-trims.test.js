import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseRMazdaCx52023XdUpperTrimsSpecs, phaseRMazdaCx52023PracticalTrimsSpecs } from '../src/phase-r-mazda-cx5-2023-xd-upper-trims-specs.js'

test('Mazda diesel upper trims keep AT/MT and drive columns separate', () => {
  const rows = phaseRMazdaCx52023XdUpperTrimsSpecs['cx-5:0']
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.id)).size, 6)
  assert.equal(rows.filter(row => row.grade.includes('Sports Appearance')).length, 2)
  assert.deepEqual(rows.filter(row => row.grade.includes('6MT')).map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 1640, 19.5], ['4WD', 1700, 18.7]])
  assert.ok(rows.every(row => row.code === '3DA-KF2P' && row.source.includes('mazda.co.jp') && row.sourceTableColumn.includes(row.drive === 'FF' ? '2WD' : '4WD')))
})

test('Mazda Field Journey is AWD on standard 17-inch all-season tires', () => {
  const rows = phaseRMazdaCx52023PracticalTrimsSpecs['cx-5:0']
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.id)).size, 6)
  const fields = rows.filter(row => row.grade.includes('Field Journey'))
  assert.equal(fields.length, 2)
  assert.ok(fields.every(row => row.drive === '4WD' && row.tireSize === '225/65R17'))
  assert.deepEqual(fields.map(row => row.weight), [1600, 1690])
  assert.ok(rows.every(row => row.source.includes('mazda.co.jp') && row.sourceCondition.includes('2023年5月')))
})
