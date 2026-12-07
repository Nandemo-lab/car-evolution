import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRMazdaCx52021GradeMatrixSpecs } from '../src/phase-r-mazda-cx5-2021-grade-matrix-specs.js'
import { phaseRMazdaCx52020XdMatrixSpecs } from '../src/phase-r-mazda-cx5-2020-xd-matrix-specs.js'
import { phaseRMazdaCx52023PracticalTrimsSpecs } from '../src/phase-r-mazda-cx5-2023-xd-upper-trims-specs.js'

const rows = phaseRMazdaCx52021GradeMatrixSpecs['cx-5:0']

test('2021 Mazda matrix has distinct verified grades registered once', () => {
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  const registered = availableComparisonSpecs('cx-5', 0)
  assert.ok(rows.every(row => registered.filter(existing => existing.id === row.id && existing.grade === row.grade).length === 1))
  assert.ok(rows.every(row => row.source.startsWith('https://www.mazda.co.jp/') && row.equipmentSource.includes('mazda.co.jp')))
  assert.ok(rows.every(row => row.sourceTableColumn.includes(`${row.weight}kg`) && row.sourceCondition.includes('2021年11月')))
})

test('2021 20S Black Tone 19-inch differs from registered 17-inch Smart Edition', () => {
  const gas = rows.filter(row => row.grade.includes('20S'))
  assert.deepEqual(gas.map(row => [row.weight, row.tireSize]), [
    [1550, '225/55R19'], [1610, '225/55R19'],
  ])
})

test('2021 XD AT and MT keep their own diesel fuel, mass, WLTC and tire columns', () => {
  const diesel = rows.filter(row => row.grade.includes(' XD '))
  assert.equal(diesel.length, 6)
  assert.equal(diesel.filter(row => row.grade.includes('6MT')).length, 4)
  const proactiveMt = diesel.filter(row => row.grade.includes('Proactive') && row.grade.includes('6MT'))
  assert.deepEqual(proactiveMt.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 1620, 19.5], ['4WD', 1680, 18.7]])
  assert.ok(diesel.every(row => row.powertrain.includes('軽油')))
})

test('new Mazda rows add only measured configurations absent from existing rows and each other', () => {
  const newRows = [...phaseRMazdaCx52020XdMatrixSpecs['cx-5:0'], ...rows, ...phaseRMazdaCx52023PracticalTrimsSpecs['cx-5:0']]
  const ownIds = new Set(newRows.map(row => row.id))
  const measured = row => [row.grade.match(/^\d{4}年\d+月/)?.[0], row.code, row.length,
    row.width, row.height, row.weight, row.drive, row.fuelEconomy?.cycle,
    row.fuelEconomy?.kmPerL].join('|')
  const existing = availableComparisonSpecs('cx-5', 0).filter(row => !ownIds.has(row.id))
  const seen = new Set(existing.map(measured))
  for (const row of newRows) {
    assert.ok(!seen.has(measured(row)), `duplicate measured specification: ${row.grade}`)
    seen.add(measured(row))
  }
  assert.equal(newRows.length, 18)
})
