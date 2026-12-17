import test from 'node:test'
import assert from 'node:assert/strict'
import {rankAffiliateReview} from '../scripts/affiliate-review-priority.mjs'
const base={site:'carvista.jp',sourceSha:'a'.repeat(40),window:{start:'2026-12-01',end:'2026-12-14',asOfDate:'2026-12-18',timezone:'Asia/Tokyo',gscSettledThrough:'2026-12-15',ga4SettledThrough:'2026-12-15'},
publicPaths:['/a.html','/b.html','/c.html','/d.html','/e.html'],
candidates:['a','b','c','d','e','hidden'].map((k,i)=>({path:'/'+k+'.html',category:'used-car',program:'gulliver',affinity:i===2?'related':'direct',status:i===3?'pending-partnership':i===4?'active':'approved-review-required'})),
gsc:[{path:'/a.html',clicks:2,impressions:20,averagePosition:8},{path:'/b.html',clicks:3,impressions:30,averagePosition:7},{path:'/c.html',clicks:100,impressions:1000,averagePosition:5},{path:'/d.html',clicks:500,impressions:5000,averagePosition:5}],ga4:[{path:'/a.html',pageViews:20},{path:'/b.html',pageViews:30}]}
test('segregates active, approved review, and pending; ranks only comparable intent with measured traffic',()=>{
 const r=rankAffiliateReview(base)
 assert.deepEqual(r.queues['editorial-placement-review'].map(row=>row.path),['/b.html','/a.html','/c.html'])
 assert.equal(r.queues['hold-no-ad'][0].clicks,500)
 assert.equal(r.queues['optimize-existing'][0].pageViews,null)
 assert.equal(r.withheldExcluded,1)
 assert.equal(r.publicationPerformed,false)
 assert.equal(r.externalRequests,0)
})
test('partial source periods, missing rows and unverified contracts cannot yield actionable automatic placement',()=>{
 const r=rankAffiliateReview({...base,window:{...base.window,gscSettledThrough:'2026-12-13'}})
 assert.equal(r.queues['hold-no-ad'][0].clicks,null)
 assert.equal(r.queues['hold-no-ad'][0].action,'hold-no-ad')
 assert.equal(r.queues['editorial-placement-review'][0].trafficEvidence,'ga4-only')
 assert.throws(()=>rankAffiliateReview({...base,candidates:[...base.candidates,base.candidates[0]]}),/duplicate/)
 assert.throws(()=>rankAffiliateReview({...base,gsc:[{...base.gsc[0],clicks:21}]}),/GSC/)
 assert.throws(()=>rankAffiliateReview({...base,candidates:[{...base.candidates[0],url:'https://example.com'}]}),/fields/)
})

test('provider calendar observations are useful for priority only without mislabeling GA4 timezone or settlement',()=>{
 const input={...base,ga4:[],window:{...base.window,timezone:'provider-date-labels',gscSettledThrough:null,ga4SettledThrough:null,gscObservedThrough:'2026-12-14'}}
 const r=rankAffiliateReview(input)
 assert.equal(r.queues['editorial-placement-review'][0].trafficEvidence,'gsc-observed-only')
 assert.equal(r.queues['editorial-placement-review'][0].clicks,3)
 assert.equal(r.queues['editorial-placement-review'][0].pageViews,null)
 assert.throws(()=>rankAffiliateReview({...input,ga4:base.ga4}),/mix/)
})
