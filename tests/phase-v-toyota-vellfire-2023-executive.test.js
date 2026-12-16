import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseVToyotaVellfire2023ExecutiveSpecs } from '../src/phase-v-toyota-vellfire-2023-executive-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2023 Executive Lounge HEV FF and E-Four retain Toyota individual grade columns', () => {
  const rows = phaseVToyotaVellfire2023ExecutiveSpecs['vellfire:2']
  assert.deepEqual(rows.map(row => [row.code, row.drive, row.weight, row.fuelEconomy.kmPerL]), [
    ['6AA-AAHH40W', 'FF', 2250, 17.5],
    ['6AA-AAHH45W', '4WD', 2310, 16.5],
  ])
  const registered = availableComparisonSpecs('vellfire', 2)
  for (const row of rows) {
    assert.equal(row.source.endsWith(row.drive === 'FF' ? '/10149472/' : '/10149473/'), true)
    assert.equal(row.seats, 7)
    assert.equal(row.height, 1945)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    const samePhysicalGrade = registered.filter(candidate =>
      candidate.code === row.code && candidate.drive === row.drive &&
      candidate.grade.includes('2023年6月') &&
      /(?:Executive Lounge|エグゼクティブラウンジ)/.test(candidate.grade))
    assert.deepEqual(samePhysicalGrade.map(candidate => candidate.id), [row.id])
    assert.deepEqual(validateExactSpec(row, { code: 'AAHH40W / AAHH45W', startYear: '2023' }, 'vellfire:2'), [])
  }
})
