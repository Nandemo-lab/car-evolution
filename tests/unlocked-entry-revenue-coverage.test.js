import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reviewedPurchaseRoutePairs,REVIEWED_ROUTE_SCOPES} from '../src/reviewed-purchase-route-events.js'
import {DAILY_AD_GROUPS} from '../src/daily-ga4-ad-observation.js'

// Source-level scope check, not rendered-anchor or live/GA4 evidence.
const read=p=>JSON.parse(readFileSync(new URL('../docs/operations/'+p,import.meta.url),'utf8'))
const review=read('unlocked-entry-revenue-review-20261220.json')
const locked=new Set(read('seo-growth-27-lock-review-20261220.json').lockReview.map(r=>r.path))
const partnersByDestination=new Map(DAILY_AD_GROUPS.flatMap(g=>g.paths.map(p=>[p,g.partner])))
const pairs=reviewedPurchaseRoutePairs(REVIEWED_ROUTE_SCOPES.extension)
const sources=review.rows.filter(r=>r.path!=='/')
const reviewed=new Set(sources.map(r=>r.path))
test('13 unmonetized, unlocked entry pages account for 302 historical PV, with unchanged 27 observation locks',()=>{
 assert.equal(review.site,'carvista.jp')
 assert.equal(locked.size,27);assert.equal(reviewed.size,13)
 assert.equal(sources.reduce((total,r)=>total+r.pv,0),302)
 for(const r of sources){assert.equal(r.locked,false);assert(!locked.has(r.path));assert(!partnersByDestination.has(r.path))}
 const home=review.rows.find(r=>r.path==='/')
 assert.equal(home.pv,52);assert.equal(home.action,'navigation-only');assert(!pairs.some(p=>p.source==='/'));assert(!partnersByDestination.has('/'))
})
test('43 reviewed internal routes include 24 approved ad-destination and one editorial-only route for the 13 sources',()=>{
 assert.equal(pairs.length,43)
 const subset=pairs.filter(p=>reviewed.has(p.source))
 assert.equal(subset.length,25)
 assert.equal(subset.filter(p=>partnersByDestination.has(p.destination)).length,24)
 assert.deepEqual(subset.filter(p=>!partnersByDestination.has(p.destination)),[{source:'/choose-two-vehicles.html',destination:'/car-loan-three-five-ten-year-ownership.html'}])
 for(const r of sources)assert(subset.some(p=>p.source===r.path&&partnersByDestination.has(p.destination)),r.path+' lacks an approved purchase/valuation/insurance destination')
 assert.equal(partnersByDestination.size,64)
 assert(![...partnersByDestination.values()].some(p=>/rakuten/i.test(p)))
})
