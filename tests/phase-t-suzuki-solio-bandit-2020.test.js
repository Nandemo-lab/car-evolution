import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseTSuzukiSolioBandit2020Specs } from '../src/phase-t-suzuki-solio-bandit-2020-specs.js'

test('2020 Bandit MV launch grades match manufacturer FF and 4WD columns once', () => {
  const grades = phaseTSuzukiSolioBandit2020Specs['solio:3']
  assert.deepEqual(grades.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', 1000, 19.6], ['4WD', 1040, 18.4],
  ])
  const registered = availableComparisonSpecs('solio', 3)
  for (const row of grades) {
    assert.equal(row.code, '5AA-MA37S')
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    const samePhysicalGrade = registered.filter(candidate =>
      candidate.code === row.code && candidate.drive === row.drive &&
      candidate.grade.includes('2020年12月') &&
      candidate.grade.includes('バンディット') &&
      candidate.grade.includes('HYBRID MV'))
    assert.deepEqual(samePhysicalGrade.map(candidate => candidate.id), [row.id])
  }
})
