import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRMazdaCx52020XdMatrixSpecs } from '../src/phase-r-mazda-cx5-2020-xd-matrix-specs.js'

const rows = phaseRMazdaCx52020XdMatrixSpecs['cx-5:0']

test('2020 May diesel matrix separates the 190 PS revision and is registered once', () => {
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.id)).size, 8)
  assert.ok(rows.every(row => availableComparisonSpecs('cx-5', 0).filter(existing => existing.id === row.id && existing.grade === row.grade).length === 1))
  assert.ok(rows.every(row => row.powertrain.includes('190PS') && row.source.includes('mazda.co.jp')))
  assert.ok(rows.every(row => row.sourceTableColumn.includes(row.weight + 'kg') && row.sourceCondition.includes('12月改良後の200PS車と区別')))
})

test('2020 Smart Edition launch has official release and 17-inch AT/MT columns', () => {
  const smart = rows.filter(row => row.grade.includes('Smart Edition'))
  assert.deepEqual(smart.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', 1610, 17.4], ['4WD', 1670, 16.6],
    ['FF', 1600, 19.4], ['4WD', 1660, 18.6],
  ])
  assert.ok(smart.every(row => row.tireSize === '225/65R17' && row.releaseSource.includes('200528a.html')))
})

test('repeated equipment trim names do not inflate measured configurations', () => {
  assert.equal(rows.filter(row => row.grade.includes('Proactive')).length, 4)
  assert.equal(rows.filter(row => row.grade.includes('Exclusive Mode') || row.grade.includes('Silk Beige')).length, 0)
})
