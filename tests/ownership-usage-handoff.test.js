import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import { handoffOwnershipUsage } from '../src/ownership-calculator.js'
import { readPlanningState, updatePlanningState } from '../src/vehicle-planning-state.js'
const storage = () => { const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)} }
const fields=(distance='14500',fuelPrice='168.5')=>new Map([['distance',distance],['fuelPrice',fuelPrice],['gasTotal','2400000'],['hybridResale','1200000'],['holdingYears','7'],['gasEconomy','14']])
test('only valid shared annual usage moves between articles and the existing multi-car planner',()=>{
  const s=storage()
  updatePlanningState({spaceWidth:2200,purchaseByGrade:{'voxy:0:grade-a':3000000},costByGrade:{'voxy:0:grade-a':{resale5Yen:1200000}}},s)
  assert.deepEqual(handoffOwnershipUsage(fields(),s),{ok:true})
  assert.deepEqual(readPlanningState(s),{spaceWidth:2200,distanceKm:14500,yenPerLitre:168.5,purchaseByGrade:{'voxy:0:grade-a':3000000},costByGrade:{'voxy:0:grade-a':{resale5Yen:1200000}}})
  assert.deepEqual(handoffOwnershipUsage(fields('1000','180'),s),{ok:true})
  assert.equal(readPlanningState(s).distanceKm,1000)
  assert.equal(readPlanningState(s).yenPerLitre,180)
})
test('missing, zero, fractional or out-of-range data never replaces existing valid usage',()=>{
  const s=storage();handoffOwnershipUsage(fields(),s)
  for(const [d,p] of [['','180'],['0','180'],['1.5','180'],['100001','180'],['1000',''],['1000','0'],['1000','180.01'],['1000','1001']]){
    assert.equal(handoffOwnershipUsage(fields(d,p),s).ok,false)
    assert.deepEqual(readPlanningState(s),{distanceKm:14500,yenPerLitre:168.5})
  }
})
test('storage failure is visible and never claims successful transfer',()=>{
  assert.equal(handoffOwnershipUsage(fields(),null).ok,false)
  assert.equal(handoffOwnershipUsage(fields(),{getItem:()=>null,setItem:()=>{throw new Error('blocked')}}).ok,false)
})

test('comparison entry and SEO describe the existing cost tool without promising unverified estimates',()=>{
  const html=readFileSync(new URL('../choose-two-vehicles.html',import.meta.url),'utf8')
  assert.match(html,/<h1>車種・グレード比較と保有費シミュレーター<\/h1>/)
  assert.match(html,/href="#verified-vehicle-finder"/)
  assert.match(html,/id="verified-vehicle-finder"/)
  assert.match(html,/未入力の売却額を0円とはせず/)
  const vite=readFileSync(new URL('../vite.config.js',import.meta.url),'utf8')
  const meta=vite.match(/'choose-two-vehicles\.html': \{[\s\S]*?\n  \},/)?.[0]
  assert.ok(meta)
  assert.match(meta,/燃費・サイズ・保有費を最大3台で試算/)
  assert.match(meta,/3・5・7・10年/)
  assert.doesNotMatch(meta,/掲載43車種/)
})
