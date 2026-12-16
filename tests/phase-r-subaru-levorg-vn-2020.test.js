import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRSubaruLevorgVn2020Specs } from '../src/phase-r-subaru-levorg-vn-2020-specs.js'
import { phasePSubaruLevorg2023SmartSpecs } from '../src/phase-p-subaru-levorg-2023-smart-specs.js'

test('2020 VN launch GT-H complements two existing distinct EX trims', () => {
  const grades = phaseRSubaruLevorgVn2020Specs['levorg:1']
  assert.deepEqual(grades.map(({ weight }) => weight), [1550, 1570, 1580])
  assert.deepEqual(grades.map(({ tireSize }) => tireSize), [
    '215/50R17', '225/45R18', '225/45R18',
  ])
  assert.deepEqual(grades.map(({ fuelEconomy }) => fuelEconomy.kmPerL), [16.6, 16.5, 16.5])
  const registered = availableComparisonSpecs('levorg', 1)
  for (const candidate of grades) {
    assert.equal(candidate.fuelEconomy.cycle, 'JC08')
    assert.equal(candidate.code, '4BA-VN5')
    assert.equal(registered.filter(row => row.id === candidate.id).length, 1)
    assert.equal(registered.filter(row => row.source === candidate.source).length, 1)
  }
})

test('2023 Smart Edition separates EyeSight X grades without inventing tire dimensions', () => {
  const grades = phasePSubaruLevorg2023SmartSpecs['levorg:1']
  assert.deepEqual(grades.map(({ id }) => id), [
    'subaru-202307-levorg-smart-10149632', 'subaru-202307-levorg-smart-10149633',
  ])
  assert.equal(grades[0].grade.includes('アイサイトX無'), true)
  assert.equal(grades[1].grade.includes('アイサイトX有'), true)
  const registered = availableComparisonSpecs('levorg', 1)
  for (const candidate of grades) {
    assert.equal(candidate.tireSize, undefined)
    assert.equal(candidate.fuelEconomy.cycle, 'JC08')
    assert.equal(candidate.fuelEconomy.kmPerL, 16.5)
    assert.equal(candidate.weight, 1570)
    assert.equal(registered.filter(row => row.id === candidate.id).length, 1)
    assert.equal(registered.filter(row => row.source === candidate.source).length, 1)
  }
})
