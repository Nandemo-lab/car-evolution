import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQSuzukiSpaciaCustomMk53s2020Specs } from '../src/phase-q-suzuki-spacia-custom-mk53s-2020-specs.js'

test('2020 Custom GS, XS and XS turbo separate all six launch configurations', () => {
  const grades = phaseQSuzukiSpaciaCustomMk53s2020Specs['spacia:1']
  assert.deepEqual(grades.map(row => row.fuelEconomy.kmPerL), [21.2, 20.2, 21.2, 20.2, 19.8, 19.2])
  assert.deepEqual(grades.map(row => row.code), [
    '5AA-MK53S', '5AA-MK53S', '5AA-MK53S', '5AA-MK53S', '4AA-MK53S', '4AA-MK53S',
  ])
  const registered = availableComparisonSpecs('spacia', 1)
  for (const row of grades) {
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.equal(row.weight, undefined)
    assert.equal(row.height, undefined)
    assert.match(row.sourceCatalog, /\/202008\/101309\d\d\/$/)
    assert.equal(registered.filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.equal(grades[4].powertrain.includes('ターボ'), true)
  assert.equal(grades[2].powertrain.includes('ターボ'), false)
})
