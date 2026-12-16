import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQMazdaCx52025BlackDriveSpecs } from '../src/phase-q-mazda-cx5-2025-black-drive-specs.js'

const rows = phaseQMazdaCx52025BlackDriveSpecs['cx-5:0']
const find = (grade, drive) => rows.find(row => row.grade.includes(grade) && row.drive === drive)

test('eight exact 2025 Mazda grade columns are distinct from previously registered grades', () => {
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.id)).size, 8)
  const earlier = availableComparisonSpecs('cx-5', 0).filter(row => !rows.some(candidate => candidate.id === row.id))
  const earlierColumns = new Set(earlier.map(row => row.sourceTableColumn || row.sourceColumn).filter(Boolean))
  for (const row of rows) {
    assert.equal(earlierColumns.has(row.sourceTableColumn), false, row.sourceTableColumn)
    assert.match(row.source, /^https:\/\/www\.mazda\.co\.jp\/.*\.pdf#page=[23]$/)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(row.seats, 5)
    assert.match(row.grade, /19インチ.*標準ルーフ/)
  }
})

test('fuel and mass comparison uses matched engine and drive rather than optioned roof', () => {
  const gasFF = find('20S Black Selection', 'FF')
  const gasAWD = find('20S Black Selection', '4WD')
  const dieselFF = find('XD Black Selection', 'FF')
  const dieselAWD = find('XD Black Selection', '4WD')
  assert.deepEqual([gasFF.weight, gasAWD.weight, gasFF.fuelEconomy.kmPerL, gasAWD.fuelEconomy.kmPerL], [1550, 1610, 14.6, 14.0])
  assert.deepEqual([dieselFF.weight, dieselAWD.weight, dieselFF.fuelEconomy.kmPerL, dieselAWD.fuelEconomy.kmPerL], [1650, 1710, 17.4, 16.6])
  assert.equal(find('XD Drive Edition', 'FF').weight, 1650)
  assert.deepEqual([find('XD Sports Appearance', 'FF').weight, find('XD Sports Appearance', '4WD').weight], [1650, 1710])
  assert.deepEqual([find('XD Sports Appearance', 'FF').fuelEconomy.kmPerL, find('XD Sports Appearance', '4WD').fuelEconomy.kmPerL], [17.4, 16.6])
  assert.match(find('XD Drive Edition', '4WD').sourceCondition, /サンルーフ.*\+10kg/)
})
