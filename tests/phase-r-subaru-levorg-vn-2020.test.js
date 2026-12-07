import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRSubaruLevorgVn2020Specs } from '../src/phase-r-subaru-levorg-vn-2020-specs.js'

test('2020 VN launch GT EX and STI Sport EX retain official wheel and mass distinction', () => {
  const [gt, sti] = phaseRSubaruLevorgVn2020Specs['levorg:1']
  assert.deepEqual([gt.weight, sti.weight], [1550, 1580])
  assert.deepEqual([gt.tireSize, sti.tireSize], ['215/50R17', '225/45R18'])
  assert.deepEqual([gt.fuelEconomy.kmPerL, sti.fuelEconomy.kmPerL], [16.6, 16.5])
  for (const candidate of [gt, sti]) {
    assert.equal(candidate.fuelEconomy.cycle, 'JC08')
    const registered = availableComparisonSpecs('levorg', 1)
    assert.ok(registered.filter(row => row.id === candidate.id).length <= 1)
    assert.equal(registered.some(row => row.id !== candidate.id && row.source === candidate.source), false)
  }
})
