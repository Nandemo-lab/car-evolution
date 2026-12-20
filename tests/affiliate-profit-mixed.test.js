import test from 'node:test'
import assert from 'node:assert/strict'
import {planMixedAffiliateFunnel} from '../src/affiliate-profit-scenarios.js'
const p={partner:'carnext',rewardYen:1000,rewardAsOf:'2026-12-17',allocationBp:5000,visibleAdPageBp:10000,clickPerVisibleBp:10000,generatedPerClickBp:5000,approvedPerGeneratedBp:4000}
const row={id:'standard',operatingCostYen:1000,directAdPageBp:5000,eligibleEntryBp:5000,toAdPageBp:2000,programs:[p,{...p,partner:'gulliver',rewardYen:2000}]}
const input=(r=row)=>({site:'carvista.jp',targetNetYen:30000,totalPvBenchmarks:[1100,10000],scenarios:[r]})
test('mixed programs share the same base, route PV included once and approval separate from generation',()=>{
 const r=planMixedAffiliateFunnel(input()).rows[0]
 // One base PV creates .6 opportunity, each partner gets .3; .2 approval per click.
 assert.equal(r.requiredExpectedBasePv,173)
 assert.equal(r.requiredExpectedTotalPv,191)
 assert.equal(r.expectedGrossYenPerBasePv,180)
 const proj=r.projections[0]
 assert.equal(proj.modeledBasePv,1000)
 assert.equal(proj.modeledTotalPv,1100)
 assert.equal(proj.expectedGrossYenFloor,180000)
 assert.equal(proj.expectedNetYenFloor,179000)
 assert.deepEqual(proj.programs.map(x=>[x.expectedAllocatedPages,x.expectedClicks,x.expectedGenerated,x.expectedApproved]),[[300,300,150,60],[300,300,150,60]])
})
test('unknown cost and no expected conversion are not zero-cost or zero-PV goals',()=>{
 const a=planMixedAffiliateFunnel(input({...row,operatingCostYen:null})).rows[0]
 assert.equal(a.requiredExpectedTotalPv,null);assert.equal(a.projections[0].expectedNetYenFloor,null)
 const b=planMixedAffiliateFunnel(input({...row,programs:[{...p,approvedPerGeneratedBp:0}]})).rows[0]
 assert.equal(b.requiredExpectedBasePv,null);assert.equal(b.projections[0].expectedGrossYenFloor,0)
})
test('overlapping base shares, allocation and duplicate partners are rejected',()=>{
 for(const bad of [{...row,directAdPageBp:6000},{...row,programs:[p,{...p,partner:'gulliver',allocationBp:5001}]},{...row,programs:[p,p]},{...row,programs:[{...p,approvedPerGeneratedBp:10001}]},{...row,programs:[{...p,rewardAsOf:'2026-02-30'}]}])assert.throws(()=>planMixedAffiliateFunnel(input(bad)))
})
test('conservative, standard and favorable retain assumption classification and monotonic results',async()=>{
 const fs=await import('node:fs/promises')
 const config=JSON.parse(await fs.readFile(new URL('../docs/operations/affiliate-profit-mixed-assumptions-20261220.json',import.meta.url)))
 const result=planMixedAffiliateFunnel(config)
 assert.equal(result.kind,'hypothetical-mixed-expected-value-not-measured')
 assert.ok(result.rows[0].requiredExpectedTotalPv>result.rows[1].requiredExpectedTotalPv)
 assert.ok(result.rows[1].requiredExpectedTotalPv>result.rows[2].requiredExpectedTotalPv)
 assert.equal(result.outboundRequests,0)
})
