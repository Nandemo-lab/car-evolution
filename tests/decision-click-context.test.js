import {test} from 'node:test'
import assert from 'node:assert/strict'
import {decisionContextForEvent as context} from '../src/decision-click-context.js'
function session(){const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('only recorded successful tool events create a bounded same-tab context',()=>{
 const s=session(), now=1800000000000
 assert.equal(context('click_vehicle_valuation',s,now),'no_recorded_tool')
 assert.equal(context('click_unrelated',s,now),null)
 assert.equal(s.m.size,0)
 for(const name of ['use_ownership_calculator','use_multi_vehicle_ownership','use_loan_comparison','use_lease_ownership_comparison','use_phev_cost_comparison']){
  assert.equal(context(name,s,now),null)
  assert.deepEqual([...s.m.values()],[String(now)])
  assert.equal(context('view_managed_affiliate',s,now+1),'recent_tool')
  assert.equal(context('click_used_car_search',s,now+1799999),'recent_tool')
 }
 assert.equal(context('click_vehicle_valuation',s,now+1800000),'no_recorded_tool')
 assert.equal(s.m.size,0)
 assert.equal(context('click_vehicle_valuation',session(),now+1),'no_recorded_tool')
})
test('unavailable/malformed/future markers do not masquerade as no recorded use',()=>{
 const s=session(),now=1800000000000
 assert.equal(context('click_used_car_search',null,now),'unavailable')
 context('use_ownership_calculator',s,now+1)
 assert.equal(context('view_legacy_affiliate',s,now),'unavailable')
 s.m.set([...s.m.keys()][0],'arbitrary')
 assert.equal(context('click_vehicle_valuation',s,now),'unavailable')
 assert.equal(context('click_vehicle_valuation',s,NaN),'unavailable')
})


test('insurance quote uses the same bounded context as managed visibility',()=>{
 const s=session(),now=1800000000000
 assert.equal(context('click_auto_insurance_quote',s,now),'no_recorded_tool')
 context('use_ownership_calculator',s,now)
 assert.equal(context('click_auto_insurance_quote',s,now+1),'recent_tool')
 assert.equal(context('click_auto_insurance_quote',s,now+1800000),'no_recorded_tool')
 assert.equal(context('click_auto_insurance_quote',null,now),'unavailable')
})
