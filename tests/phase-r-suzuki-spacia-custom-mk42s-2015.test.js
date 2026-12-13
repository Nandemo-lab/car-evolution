import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRSuzukiSpaciaCustomMk42s2015Specs } from '../src/phase-r-suzuki-spacia-custom-mk42s-2015-specs.js'

test('2015 Custom NA and turbo preserve May and August launch conditions', () => {
  const grades = phaseRSuzukiSpaciaCustomMk42s2015Specs['spacia:0']
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [30.6, 29.0, 30.6, 29.0, 26.8, 25.6, 26.8, 25.6])
  assert.equal(new Set(grades.map(row => row.sourceTableColumn)).size, 8)
  const registered = availableComparisonSpecs('spacia', 0)
  for (const [index, row] of grades.entries()) {
    assert.equal(row.code, 'DAA-MK42S')
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.equal(row.source.includes(index < 4 ? '/0519/' : '/0818b/'), true)
    assert.equal(row.weight, undefined)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
    const month = index < 4 ? 5 : 8
    const trim = index < 4 ? index < 2 ? 'GS' : 'XS' : index < 6 ? 'GSターボ' : 'XSターボ'
    const samePhysicalGrade = registered.filter(candidate =>
      candidate.code === row.code && candidate.drive === row.drive &&
      candidate.grade.includes(`2015年${month}月`) &&
      new RegExp(`カスタム\\s*${trim}(?:[・\\s]|$)`).test(candidate.grade))
    assert.deepEqual(samePhysicalGrade.map(candidate => candidate.id), [row.id])
  }
})
