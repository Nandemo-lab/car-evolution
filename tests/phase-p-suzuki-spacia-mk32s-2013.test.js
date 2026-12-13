import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phasePSuzukiSpaciaMk32s2013Specs } from '../src/phase-p-suzuki-spacia-mk32s-2013-specs.js'
import { phasePSuzukiSpaciaMk42s2015GSpecs } from '../src/phase-p-suzuki-spacia-mk42s-2015-g-specs.js'

test('2013 MK32S G, X and T retain the official drive, height and turbo distinctions', () => {
  const grades = phasePSuzukiSpaciaMk32s2013Specs['spacia:0']
  assert.deepEqual(grades.map(row => row.weight), [890, 850, 900, 870, 920])
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [26.8, 29.0, 26.8, 26.0, 25.0])
  assert.deepEqual(grades.map(row => row.turningRadius), [4.2, 4.2, 4.2, 4.4, 4.4])
  const registered = availableComparisonSpecs('spacia', 0)
  assert.equal(registered.filter(row => row.id === 'suzuki-201303-spacia-g-ff').length, 1)
  for (const row of grades) {
    assert.equal(row.code, 'DBA-MK32S')
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.equal(grades[3].powertrain.includes('ターボ'), true)
  assert.equal(grades[1].powertrain.includes('ターボ'), false)
})

test('2015 MK42S standard G retains its S-Ene Charge launch columns beside X and T', () => {
  const grades = phasePSuzukiSpaciaMk42s2015GSpecs['spacia:0']
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [32.0, 29.0])
  const registered = availableComparisonSpecs('spacia', 0)
  for (const row of grades) {
    assert.equal(row.code, 'DAA-MK42S')
    assert.equal(row.length, undefined)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.equal(grades[0].sourceTableColumn.includes('G / 2WD'), true)
})
