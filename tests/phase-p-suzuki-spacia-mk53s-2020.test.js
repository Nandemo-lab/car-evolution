import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phasePSuzukiSpaciaMk53s2020Specs } from '../src/phase-p-suzuki-spacia-mk53s-2020-specs.js'

test('2020 MK53S standard G and X retain their distinct drive and fuel conditions', () => {
  const grades = phasePSuzukiSpaciaMk53s2020Specs['spacia:1']
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [22.2, 20.2, 21.2, 20.2])
  assert.deepEqual(grades.map(row => row.sourceTableColumn.split(' / ')[0]), [
    'HYBRID G', 'HYBRID G', 'HYBRID X', 'HYBRID X',
  ])
  const registered = availableComparisonSpecs('spacia', 1)
  for (const row of grades) {
    assert.equal(row.code, '5AA-MK53S')
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(row.length, undefined)
    assert.equal(row.weight, undefined)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.equal(grades[0].sourceCondition.includes('非装着車は安全装備が異なり'), true)
  assert.equal(grades[2].sourceCondition.includes('ACCはアップグレードパッケージ選択時のみ'), true)
})
