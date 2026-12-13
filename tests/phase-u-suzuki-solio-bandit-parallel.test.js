import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseUSuzukiSolioBanditParallelSpecs } from '../src/phase-u-suzuki-solio-bandit-parallel-specs.js'

test('Bandit SV parallel hybrids remain separate from mild hybrid MV and standard Solio', () => {
  const older = phaseUSuzukiSolioBanditParallelSpecs['solio:2'][0]
  const newer = phaseUSuzukiSolioBanditParallelSpecs['solio:3'][0]
  assert.deepEqual([older.code, older.drive, older.weight, older.fuelEconomy],
    ['DAA-MA46S', 'FF', 990, { cycle: 'JC08', kmPerL: 32 }])
  assert.deepEqual([newer.code, newer.drive, newer.weight, newer.fuelEconomy],
    ['5AA-MA47S', 'FF', undefined, { cycle: 'WLTC', kmPerL: 22.3 }])
  assert.equal(older.seats, undefined, 'do not infer the 2016 launch capacity')
  assert.equal(newer.length, undefined, 'do not backdate 2024 body measurements')
  for (const [generation, row, year] of [[2, older, '2016年11月'], [3, newer, '2022年12月']]) {
    const registered = availableComparisonSpecs('solio', generation)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    const samePhysicalGrade = registered.filter(candidate =>
      candidate.code === row.code && candidate.drive === row.drive &&
      candidate.grade.includes(year) && candidate.grade.includes('バンディット') &&
      candidate.grade.includes('HYBRID SV'))
    assert.deepEqual(samePhysicalGrade.map(candidate => candidate.id), [row.id])
    assert.match(row.powertrain, /5AGS/)
  }
})
