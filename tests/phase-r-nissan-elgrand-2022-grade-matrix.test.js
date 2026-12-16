import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRNissanElgrand2022GradeMatrixSpecs } from '../src/phase-r-nissan-elgrand-2022-grade-matrix-specs.js'

const rows = phaseRNissanElgrand2022GradeMatrixSpecs['elgrand:2']

test('Nissan 2022 Elgrand official page has twelve 2WD and twelve 4WD grade/seat columns', () => {
  assert.equal(rows.length, 24)
  assert.equal(rows.filter(row => row.drive === 'FF').length, 12)
  assert.equal(rows.filter(row => row.drive === '4WD').length, 12)
  assert.equal(new Set(rows.map(row => row.id)).size, 24)
  assert.equal(new Set(rows.map(row => row.grade)).size, 24)
  const registered = new Map(availableComparisonSpecs('elgrand', 2).map(row => [row.id, row]))
  assert.ok(rows.every(row => registered.get(row.id)?.grade === row.grade))
  assert.ok(rows.every(row => row.source.includes('20221101/elgrand_specsheet.pdf#page=3')))
})

test('the Nissan 3.5L and 2.5L have their own model code, mass and WLTC by drive', () => {
  const column = n => rows.filter(row => row.id.includes(`-${n}-`))
  assert.deepEqual(column(1).map(row => [row.code, row.weight, row.fuelEconomy.kmPerL]), [
    ['5BA-PE52', 2020, 8.7], ['5BA-PNE52', 2080, 8.4],
  ])
  assert.deepEqual(column(7).map(row => [row.code, row.weight, row.fuelEconomy.kmPerL]), [
    ['5BA-TE52', 1950, 10.0], ['5BA-TNE52', 2020, 9.7],
  ])
  assert.deepEqual(column(12).map(row => [row.seats, row.length, row.weight]), [
    [8, 4965, 1930], [8, 4965, 2000],
  ])
})
