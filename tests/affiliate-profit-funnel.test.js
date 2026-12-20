import test from 'node:test'
import assert from 'node:assert/strict'
import {planAffiliateFunnel,planAffiliateProfit} from '../src/affiliate-profit-scenarios.js'
const scenario={id:'standard-carnext',partner:'carnext',rewardYen:3300,rewardAsOf:'2026-12-17',operatingCostYen:0,directAdPageBp:3000,eligibleEntryBp:3500,toAdPageBp:500,visibleAdPageBp:6000,clickPerVisibleBp:500,confirmedPerClickBp:500}
const input=(...rows)=>({site:'carvista.jp',targetNetYen:30000,scenarios:rows.length?rows:[scenario]})
test('stage ceilings include incremental destination PV once, separately from base PV',()=>{
 const r=planAffiliateFunnel(input()).rows[0]
 assert.deepEqual([r.requiredConfirmed,r.requiredClicks,r.requiredVisibleAdPageViews,r.requiredAdPageViews,r.requiredBasePageViews,r.incrementalAdPageViews,r.requiredModeledTotalPageViews],[10,200,4000,6667,20999,368,21367])
 assert.equal(planAffiliateFunnel(input()).kind,'hypothetical-funnel-not-measured')
})
test('zero route clicks with existing direct ad pages reduces to direct funnel; no extra destination PV',()=>{
 const r=planAffiliateFunnel(input({...scenario,directAdPageBp:10000,eligibleEntryBp:0,toAdPageBp:0,visibleAdPageBp:10000,clickPerVisibleBp:200})).rows[0]
 const simple=planAffiliateProfit({site:'carvista.jp',targetNetYen:30000,operatingCostYen:0,scenarios:[{id:'base',partner:'carnext',rewardYen:3300,rewardAsOf:'2026-12-17',clicksPerPageViewBp:200,confirmedPerClickBp:500}]}).rows[0]
 assert.equal(r.requiredModeledTotalPageViews,simple.requiredPageViews)
 assert.equal(r.incrementalAdPageViews,0)
})
test('increasing internal transitions reduces modeled base need; cost stress and unknown cost remain distinct',()=>{
 const a=planAffiliateFunnel(input()).rows[0],b=planAffiliateFunnel(input({...scenario,toAdPageBp:1500})).rows[0]
 assert(b.requiredBasePageViews<a.requiredBasePageViews)
 assert.equal(planAffiliateFunnel(input({...scenario,operatingCostYen:4000})).rows[0].requiredConfirmed,11)
 const u=planAffiliateFunnel(input({...scenario,operatingCostYen:null})).rows[0]
 for(const k of ['requiredGrossYen','requiredConfirmed','requiredClicks','requiredVisibleAdPageViews','requiredAdPageViews','requiredBasePageViews','incrementalAdPageViews','requiredModeledTotalPageViews'])assert.equal(u[k],null)
})
test('invalid overlap, impossible route, malformed assumptions and duplicates fail closed',()=>{
 for(const bad of [{eligibleEntryBp:8000},{directAdPageBp:0,toAdPageBp:0},{visibleAdPageBp:0},{confirmedPerClickBp:0},{clickPerVisibleBp:10001},{rewardAsOf:'2026-02-30'},{rawVisitor:'x'}])assert.throws(()=>planAffiliateFunnel(input({...scenario,...bad})))
 assert.throws(()=>planAffiliateFunnel(input(scenario,scenario)))
 assert.throws(()=>planAffiliateFunnel({...input(),site:'other.jp'}))
})
