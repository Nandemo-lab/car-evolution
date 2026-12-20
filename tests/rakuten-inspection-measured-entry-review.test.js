import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DAILY_AD_GROUPS} from '../src/daily-ga4-ad-observation.js'
import {reviewedPurchaseRoutePairs} from '../src/reviewed-purchase-route-events.js'
import prius from '../src/data/comparisons/prius-30-vs-50.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const doc=p=>JSON.parse(read('docs/operations/'+p))
const review=doc('rakuten-inspection-measured-entry-review-20261221.json')
const ga4=doc(review.ga4.file),gsc=doc(review.gsc.file).gsc
const lock=doc('seo-growth-27-lock-review-20261220.json')
const pilot=doc('rakuten-car-inspection-pilot-20261220.json')
const inventory=DAILY_AD_GROUPS.flatMap(x=>x.paths)
test('measured inspection-related page evidence reconciles to its historical report; no missing row becomes zero',()=>{
 const pv=new Map(ga4.rows),search=new Map(gsc.rows.map(([p,...r])=>[p,r]))
 assert.equal(ga4.rows.length,246)
 assert.equal(ga4.rows.reduce((a,[,v])=>a+v,0),1888)
 assert.deepEqual(review.ga4.period,ga4.period)
 assert.deepEqual(review.gsc.period,{start:gsc.start,end:gsc.end})
 assert.equal(review.ga4.settled,false);assert.equal(review.ga4.missingRowsAreZero,false)
 assert.equal(review.gsc.queryLevelNotAvailable,true)
 assert.equal(review.rows.length,6)
 assert.equal(new Set(review.rows.map(x=>x.path)).size,6)
 assert.equal(review.rows.reduce((a,r)=>a+r.reportedPv,0),157)
 assert.equal(review.relatedMeasuredReportedPv,157)
 for(const row of review.rows){
  assert.equal(row.reportedPv,pv.get(row.path))
  assert.deepEqual(row.gscSelectedRow,search.get(row.path)??null)
  assert(read(row.sourceFile).includes(row.sourceEvidence))
  assert.equal(row.directPlacement,false)
 }
 for(const row of review.priorPilotPaths){assert.equal(row.reportedPv,pv.get(row.path)??null);assert.equal(row.activated,false)}
 assert.deepEqual(review.priorPilotPaths.map(x=>x.path),pilot.suggestedFirstReview.map(x=>x.path))
})
test('existing placements and 27 monitored paths stay protected; Rakuten remains inactive',()=>{
 assert.equal(inventory.length,64);assert.equal(new Set(inventory).size,64)
 assert.equal(lock.lockReview.length,27)
 for(const row of review.rows){assert(!inventory.includes(row.path));assert(!lock.lockReview.some(x=>x.path===row.path))}
 for(const row of review.protectedExistingPlacements){assert(inventory.includes(row.path));assert.equal(row.decision,'preserve')}
 assert.equal(pilot.productionEnabled,false);assert.equal(pilot.candidateActivation,false)
 assert.equal(review.adContract.payoutJpy,pilot.payoutJpy)
 assert.equal(review.adContract.productionEnabledSlots,0);assert.equal(review.adContract.directAdsAdded,0)
})
test('PRIUS neutral link is unique, existing guide supports payment timing and independent cohort excludes pre-release',()=>{
 const {source,destination,measurementScope,previousScope}=review.candidate
 assert.equal(prius.purchaseLinks.filter(x=>x.href===destination).length,1)
 assert.match(read('src/data/first-year-cash-followups.js'),/保険更新月、車検満了月/)
 assert.doesNotMatch(purchaseDecisionLinks(prius),/https?:|<img|<script|data-partner|a8mat/)
 const old=reviewedPurchaseRoutePairs(previousScope),next=reviewedPurchaseRoutePairs(measurementScope)
 assert(!old.some(x=>x.source===source&&x.destination===destination))
 assert.deepEqual(next.filter(x=>!old.some(y=>x.source===y.source&&x.destination===y.destination)),[{source,destination}])
})
