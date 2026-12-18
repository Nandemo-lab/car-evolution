import test from 'node:test'
import assert from 'node:assert/strict'
import { setSelectedVehicleDimensions, parkingPickerChoices } from '../src/parking-vehicle-selection.js'

test('switching from an exact grade to manual entry removes the old vehicle dimensions only', () => {
  const elements = { carLength: { value: '' }, carWidth: { value: '' }, carHeight: { value: '' },
    spaceLength: { value: '5000' }, spaceWidth: { value: '2000' }, limitHeight: { value: '2100' } }
  setSelectedVehicleDimensions(elements, { length: 4695, width: 1730, height: 1895 })
  assert.deepEqual([elements.carLength.value, elements.carWidth.value, elements.carHeight.value], [4695, 1730, 1895])
  setSelectedVehicleDimensions(elements, null)
  assert.deepEqual([elements.carLength.value, elements.carWidth.value, elements.carHeight.value], ['', '', ''])
  assert.deepEqual([elements.spaceLength.value, elements.spaceWidth.value, elements.limitHeight.value], ['5000', '2000', '2100'])
})

test('a verified grade with unknown height cannot inherit height from a previous grade', () => {
  const elements = { carLength: { value: 4695 }, carWidth: { value: 1730 }, carHeight: { value: 1895 } }
  setSelectedVehicleDimensions(elements, { length: 4260, width: 1695 })
  assert.deepEqual([elements.carLength.value, elements.carWidth.value, elements.carHeight.value], [4260, 1695, ''])
})


test('search narrowing retains selected grade without changing its dimensions; clearing resets available rows', () => {
  const a = { key: 'noah' }, b = { key: 'freed' }
  const all = [a,b]
  assert.deepEqual(parkingPickerChoices(all,[b],'noah'),{rows:[a,b],selectedKey:'noah',retainedKey:'noah'})
  assert.deepEqual(parkingPickerChoices(all,[],'noah'),{rows:[a],selectedKey:'noah',retainedKey:'noah'})
  assert.deepEqual(parkingPickerChoices(all,all,'noah'),{rows:all,selectedKey:'noah',retainedKey:null})
  assert.deepEqual(parkingPickerChoices(all,[b],''),{rows:[b],selectedKey:'',retainedKey:null})
  assert.deepEqual(parkingPickerChoices(all,[b],'missing'),{rows:[b],selectedKey:'',retainedKey:null})
})
