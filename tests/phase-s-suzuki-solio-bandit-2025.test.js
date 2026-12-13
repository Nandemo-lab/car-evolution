import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSSuzukiSolioBandit2025Specs } from '../src/phase-s-suzuki-solio-bandit-2025-specs.js'

test('2025 Bandit MV launch columns distinguish FF and 4WD from standard Solio', () => {
  const grades = phaseSSuzukiSolioBandit2025Specs['solio:3']
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [22, 20.7])
  assert.deepEqual(grades.map(row => row.drive), ['FF', '4WD'])
  assert.equal(grades[0].grade.includes('ナビ非装着'), true)
  assert.equal(grades[1].grade.includes('ナビ標準'), true)
  const registered = availableComparisonSpecs('solio', 3)
  for (const row of grades) {
    assert.equal(row.code, '5AA-MAD7S')
    assert.equal(row.weight, undefined)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    const matchingPhysicalGrade = registered.filter(candidate =>
      candidate.code === row.code && candidate.drive === row.drive &&
      candidate.grade.includes('2025年1月') &&
      candidate.grade.includes('バンディット HYBRID MV'))
    assert.deepEqual(matchingPhysicalGrade.map(candidate => candidate.id), [row.id])
  }
})
