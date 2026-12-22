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

test('parking picker window preserves deep-link and all candidates remain accessible', async()=>{
 const {parkingPickerWindow}=await import('../src/parking-vehicle-selection.js')
 const all=Array.from({length:1000},(_,i)=>({key:'row-'+i,spec:{length:4000+i}}))
 let v=parkingPickerWindow(all,all,'row-999')
 assert.equal(v.rows.length,61)
 assert.equal(v.rows[0].key,'row-999')
 assert.equal(v.selectedKey,'row-999')
 assert.equal(v.matchingCount,1000)
 assert.equal(v.shownMatches,60)
 assert.equal(v.truncated,true)
 v=parkingPickerWindow(all,all,'row-999',true)
 assert.equal(v.rows.length,1000)
 assert.equal(v.selectedKey,'row-999')
 assert.equal(v.truncated,false)
 v=parkingPickerWindow(all,[all[30]],'row-999')
 assert.deepEqual(v.rows.map(row=>row.key),['row-999','row-30'])
 assert.equal(v.shownMatches,1)
 assert.equal(v.truncated,false)
})
