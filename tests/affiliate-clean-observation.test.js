import test from 'node:test'
import assert from 'node:assert/strict'
import {CLEAN_OBSERVATION_PIN as pin,summarizeAffiliateCleanObservation as summarize} from '../src/affiliate-clean-observation.js'
import {DAILY_AD_DEFINITION} from '../src/daily-ga4-ad-observation.js'
const base={site:'carvista.jp',timezone:'Asia/Tokyo',asOfDate:'2026-12-20',mitigationDay:pin.mitigationDay,qaRunId:pin.qaRunId,sourceSha:pin.sourceSha,productionSha:pin.productionSha,scopeId:pin.scopeId,days:[]}
const day=(d,opts={})=>({day:d,productionSha:pin.productionSha,scopeId:pin.scopeId,guard:{state:'verified-zero',evidenceId:'fixture-audit'},
  ga4:{definitionId:DAILY_AD_DEFINITION,settledThrough:'2026-12-27',complete:true,programs:pin.partnerIds.map(partner=>({partner,adPageViews:10,dwellEvents:1,clickEvents:0}))},
  a8:{definitionId:'a8-fixture',settledThrough:'2026-12-27',complete:true,programs:pin.partnerIds.map(partner=>({partner,reportedImpressions:14,reportedClicks:1,generatedYen:0,confirmedYen:0}))},...opts})
const filled=()=>({...base,asOfDate:'2026-12-28',days:Array.from({length:7},(_,i)=>day('2026-12-'+(21+i)))})
test('uncollected current input does not report zero or normalization',()=>{
  const result=summarize(base)
  assert.equal(result.normalizationDetermined,false)
  assert.deepEqual(result.windows.map(w=>[w.days,w.before.start,w.before.end,w.after.start,w.after.end,w.status]),[
    [7,'2026-12-13','2026-12-19','2026-12-21','2026-12-27','post-window-not-complete'],
    [28,'2026-11-22','2026-12-19','2026-12-21','2027-01-17','post-window-not-complete']])
  assert.equal(result.windows[0].after.a8.programs[0].reportedClicks,null)
})
test('settled complete verified post window becomes eligible, not achieved',()=>{
  const r=summarize(filled()).windows[0]
  assert.equal(r.status,'eligible-for-human-review')
  assert.equal(r.after.a8.programs[0].confirmedYen,0)
  assert.equal(r.programComparison[0].post.reportedImpressionsPerAdPageView,1.4)
  assert.equal(r.programComparison[0].changes.reportedClicks,null)
  assert.equal(r.programComparison[0].post.a8MinusGa4ClickEvents,7)
})
test('one missing day blocks totals',()=>{const i=filled();i.days.pop();const r=summarize(i).windows[0];assert.equal(r.status,'scope-or-day-coverage-incomplete');assert.equal(r.after.a8.programs[0].reportedClicks,null)})
test('unsafe guard day makes diagnostic ineligible',()=>{const i=filled();i.days[0].guard={state:'unsafe-or-contaminated',evidenceId:'fixture-bad'};const r=summarize(i).windows[0];assert.equal(r.status,'contaminated');assert.equal(r.programComparison[0].post.a8MinusGa4ClickEvents,null)})
test('unknown guard cannot be converted to verified zero',()=>{const i=filled();i.days[0].guard={state:'unknown',evidenceId:null};assert.equal(summarize(i).windows[0].status,'guard-review-incomplete')})
test('unsettled report is unknown rather than zero',()=>{const i=filled();i.days[6].a8.settledThrough='2026-12-26';const r=summarize(i).windows[0];assert.equal(r.status,'provider-data-incomplete');assert.equal(r.after.a8.programs[0].confirmedYen,null)})
test('new release prevents mixed scope inference',()=>{const i=filled();i.days[6].productionSha=pin.sourceSha;assert.equal(summarize(i).windows[0].status,'scope-or-day-coverage-incomplete')})
test('scope changes block comparison',()=>{const i=filled();i.days[6].scopeId='other-ads';assert.equal(summarize(i).windows[0].status,'scope-or-day-coverage-incomplete')})
test('partial report must not assume missing program zero',()=>{const i=filled();i.days[0].ga4.programs.pop();const r=summarize(i).windows[0];assert.equal(r.status,'provider-data-incomplete');assert.equal(r.after.ga4.programs[0].adPageViews,null)})
test('unknown metric uses null, blocks eligibility',()=>{const i=filled();i.days[0].a8.programs[0].confirmedYen=null;assert.equal(summarize(i).windows[0].status,'provider-data-incomplete')})
test('legacy noncanonical GA4 rows stay raw and cannot establish clean metrics even across complete days',()=>{
 const i=filled();for(const d of i.days)d.ga4.definitionId='ga4-64-path-partner-date-v1';const w=summarize(i).windows[0]
 assert.equal(w.status,'noncanonical-ga4-definition');assert.equal(w.after.ga4.programs[0].adPageViews,70)
 assert.equal(w.matchingDefinitions.ga4,false);assert.equal(w.programComparison[0].post.ga4ClickEventsPerAdPageView,null)
})
test('duplicate day and partner rejected',()=>{let i=filled();i.days.push(i.days[0]);assert.throws(()=>summarize(i),/Duplicate day/);i=filled();i.days[0].a8.programs.push(i.days[0].a8.programs[0]);assert.throws(()=>summarize(i),/duplicate partner/)})
test('future or same date row rejected',()=>{const i=filled();i.days[0].day=i.asOfDate;assert.throws(()=>summarize(i),/daily scope/)})
test('matching definitions allow raw historical deltas only, no human impression claim',()=>{
  const i=filled();i.days.push(...Array.from({length:7},(_,n)=>day('2026-12-'+(13+n))))
  const r=summarize(i).windows[0]
  assert.equal(r.matchingDefinitions.ga4,true);assert.equal(r.matchingDefinitions.a8,true);assert.equal(r.programComparison[0].changes.reportedImpressions,0)
  i.days[7].a8.definitionId='other';assert.equal(summarize(i).windows[0].programComparison[0].changes.reportedImpressions,null)
})
test('unknown input properties or program activation rejected',()=>{
  assert.throws(()=>summarize({...base,normalized:true}),/Invalid observation/)
  const i=filled();i.days[0].a8.programs[0].partner='unapproved';assert.throws(()=>summarize(i),/Unexpected or duplicate partner/)
})
