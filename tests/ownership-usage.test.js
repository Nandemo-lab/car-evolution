import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ownershipUsageReporter} from '../src/ownership-calculator.js'
test('ownership usage emits at most one event per calculation scope and no user-entered amounts',()=>{
  const events=[]
  const report=ownershipUsageReporter((name,parameters)=>events.push({name,parameters}))
  const input={distance:12345,gasTotal:4567890,hybridTotal:5678901,fuelPrice:171,gasEconomy:15,hybridEconomy:22,holdingYears:7}
  report(input);report({...input,distance:50000})
  report({...input,gasNonFuelAnnual:0,hybridNonFuelAnnual:230000,gasResale:1000000,hybridResale:2000000})
  report({...input,gasNonFuelAnnual:100000,hybridNonFuelAnnual:0,gasResale:0,hybridResale:0})
  assert.deepEqual(events,[{name:'use_ownership_calculator',parameters:{calculation_scope:'fuel-only'}},{name:'use_ownership_calculator',parameters:{calculation_scope:'full-assumptions'}}])
})
