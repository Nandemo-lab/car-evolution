import test from 'node:test'
import assert from 'node:assert/strict'
import { planAffiliateProfit } from '../src/affiliate-profit-scenarios.js'
const entry={id:'base',partner:'carnext',rewardYen:3300,rewardAsOf:'2026-12-17',clicksPerPageViewBp:200,confirmedPerClickBp:500}
const input=(extra={})=>({site:'carvista.jp',targetNetYen:30000,operatingCostYen:0,scenarios:[entry],...extra})
test('integer rounding for net target, confirmed outcomes, clicks and PV',()=>{
 const r=planAffiliateProfit(input()).rows[0]
 assert.deepEqual([r.requiredGrossYen,r.requiredConfirmed,r.requiredClicks,r.requiredPageViews],[30000,10,200,10000])
 const c=planAffiliateProfit(input({operatingCostYen:4000})).rows[0]
 assert.deepEqual([c.requiredGrossYen,c.requiredConfirmed,c.requiredClicks,c.requiredPageViews],[34000,11,220,11000])
})
test('unknown cost is not inferred to be zero',()=>{
 const r=planAffiliateProfit(input({operatingCostYen:null}))
 assert.equal(r.assumedOperatingCostYen,null)
 assert.equal(r.rows[0].requiredPageViews,null)
 assert.equal(r.rows[0].requiredConfirmed,null)
})
test('campaign reward sensitivity and non-divisible rates',()=>{
 const r=planAffiliateProfit(input({scenarios:[{...entry,partner:'gulliver',rewardYen:2200,clicksPerPageViewBp:133,confirmedPerClickBp:333}]})).rows[0]
 assert.equal(r.requiredConfirmed,14)
 assert.equal(r.requiredClicks,421)
 assert.equal(r.requiredPageViews,31655)
})
test('rejects malformed input, duplicate IDs, unsupported rates and extra identifying fields',()=>{
 for(const e of [{rewardYen:0},{confirmedPerClickBp:0},{clicksPerPageViewBp:10001},{rewardAsOf:'2026-02-30'},{visitorId:'x'}]) assert.throws(()=>planAffiliateProfit(input({scenarios:[{...entry,...e}]})))
 assert.throws(()=>planAffiliateProfit(input({scenarios:[entry,entry]})))
 assert.throws(()=>planAffiliateProfit(input({site:'other.jp'})))
 assert.throws(()=>planAffiliateProfit(input({targetNetYen:1e9,operatingCostYen:1e9,scenarios:[{...entry,rewardYen:1,clicksPerPageViewBp:1,confirmedPerClickBp:1}]})))
})
