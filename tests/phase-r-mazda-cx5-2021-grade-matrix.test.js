import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRMazdaCx52021GradeMatrixSpecs } from '../src/phase-r-mazda-cx5-2021-grade-matrix-specs.js'

const rows = phaseRMazdaCx52021GradeMatrixSpecs['cx-5:0']

test('2021 Mazda matrix has distinct verified grades and no registered grade overlap', () => {
  assert.equal(rows.length, 24)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  const registered = new Set(availableComparisonSpecs('cx-5', 0).map(row => row.grade))
  assert.ok(rows.every(row => !registered.has(row.grade)))
  assert.ok(rows.every(row => row.source.startsWith('https://www.mazda.co.jp/') && row.equipmentSource.includes('mazda.co.jp')))
  assert.ok(rows.every(row => row.sourceTableColumn.includes(`${row.weight}kg`) && row.sourceCondition.includes('2021年11月')))
})

test('2021 20S Proactive keeps its standard 17-inch column separate from Black Tone', () => {
  const gas = rows.filter(row => row.grade.includes('20S'))
  assert.deepEqual(gas.map(row => [row.weight, row.tireSize]), [
    [1540, '225/65R17'], [1600, '225/65R17'],
    [1550, '225/55R19'], [1610, '225/55R19'],
  ])
})

test('2021 XD AT and MT keep their own diesel fuel, mass, WLTC and tire columns', () => {
  const diesel = rows.filter(row => row.grade.includes(' XD '))
  assert.equal(diesel.length, 16)
  assert.equal(diesel.filter(row => row.grade.includes('6MT')).length, 6)
  const proactiveMt = diesel.filter(row => row.grade.includes('Proactive') && row.grade.includes('6MT'))
  assert.deepEqual(proactiveMt.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 1620, 19.5], ['4WD', 1680, 18.7]])
  assert.ok(diesel.every(row => row.powertrain.includes('軽油')))
})
