import test from 'node:test'
import assert from 'node:assert/strict'
import {CLEAN_OBSERVATION_PIN as p,summarizeAffiliatePublicationObservation as summarize} from '../src/affiliate-clean-observation.js'
import {DAILY_AD_DEFINITION} from '../src/daily-ga4-ad-observation.js'
// All times, run IDs, version IDs and provider counts in these fixtures are artificial.
const base=()=>({site:'carvista.jp',timezone:'Asia/Tokyo',asOfDate:'2027-01-05',scopeId:p.scopeId,publicationReceipt:null,successfulRun:null,days:[]})
const fixture=()=>({...base(),publicationReceipt:{
 site:'carvista.jp',sourceSha:p.sourceSha,previousSourceSha:p.productionSha,publicUrls:1018,heldUrls:25,adSlots:64,inspectionSlots:0,
 publishedPathsSha256:'98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6',affiliateSourceBlobSha:'9bc2e274d02fda37fb17d60f45710080b5dca0a6',
 packageHash:{files:1596,digest:'06c43f2d180ee63fea879249a22c6d2b3a99a0e5680b8b2c5f6973a8387fec77'},
 worker:'carvista-static',previousVersion:'9b06fcfb-3f79-4880-bef2-586826cdb11c',newVersion:'11111111-1111-1111-1111-111111111111',newDeploymentId:'22222222-2222-2222-2222-222222222222',routeScopeId:'fixed-40',
 postDeployChecksPassed:true,requiresSuccessfulWorkflowConclusion:true,normalizationDetermined:false,realAdClicksFromQa:0,realAdImpressionsFromQa:0,
 attempt:'1',runId:'999',workflowSha:'a'.repeat(40),deployAttemptStartedAtUtc:'2026-12-22T14:59:00+00:00',firstVerifiedActiveAtUtc:'2026-12-22T15:03:00+00:00',fullLiveVerificationCompletedAtUtc:'2026-12-22T15:05:00+00:00',liveDay:'2026-12-23',firstFullObservationDayJst:'2026-12-24'},
 successfulRun:{repository:{full_name:'Nandemo-lab/car-evolution'},head_repository:{full_name:'Nandemo-lab/car-evolution'},path:'.github/workflows/carvista-night-protected-production.yml',status:'completed',conclusion:'success',event:'workflow_dispatch',head_branch:'main',run_attempt:1,head_sha:'a'.repeat(40),id:999}})
const row=(day,productionSha,guard={state:'verified-zero',evidenceId:'synthetic-log'})=>({day,productionSha,scopeId:p.scopeId,guard,
 ga4:{definitionId:DAILY_AD_DEFINITION,settledThrough:'2027-01-04',complete:true,programs:p.partnerIds.map(partner=>({partner,adPageViews:10,dwellEvents:2,clickEvents:1}))},
 a8:{definitionId:'test-a8',settledThrough:'2027-01-04',complete:true,programs:p.partnerIds.map(partner=>({partner,reportedImpressions:12,reportedClicks:0,generatedYen:0,confirmedYen:0}))}})
const completed=()=>{const f=fixture();f.days=Array.from({length:7},(_,i)=>row('2026-12-'+(24+i),p.sourceSha));return f}
test('real unstarted input has no dates, no zeros, no success',()=>{const r=summarize(base());assert.equal(r.status,'waiting-for-protected-production-release');assert.equal(r.normalizationDetermined,false);assert.deepEqual(r.windows,[])})
test('actual release proof required before accepting data',()=>{const f=base();f.days.push(row('2026-12-25',p.sourceSha));assert.throws(()=>summarize(f),/No publication measurements/)})
test('exclude both JST dates when activation spans midnight',()=>{const r=summarize(fixture());assert.deepEqual(r.excludedBoundaryDays,{from:'2026-12-22',through:'2026-12-23'});assert.deepEqual([r.windows[0].before.start,r.windows[0].before.end,r.windows[0].after.start,r.windows[0].after.end],['2026-12-15','2026-12-21','2026-12-24','2026-12-30']);assert.equal(r.windows[1].after.end,'2027-01-20')})
test('new version daily post scope and no old-day implied zeros',()=>{const r=summarize(completed());const w=r.windows[0];assert.equal(w.status,'eligible-for-human-review');assert.equal(w.before.sameScope,false);assert.equal(w.programComparison[0].changes.reportedClicks,null);assert.equal(w.programComparison[0].post.ga4DwellEventsPerAdPageView,0.2);assert.equal(w.programComparison[0].post.ga4ClickEventsPerAdPageView,0.1);assert.equal(w.programComparison[0].post.a8MinusGa4ClickEvents,-7);assert.equal(r.normalizationDetermined,false);assert.equal(r.publicationReferenceAuthenticated,false)})
test('historical scope must be distinct from exact new SHA',()=>{const f=completed();f.days[2].productionSha=p.productionSha;assert.equal(summarize(f).windows[0].status,'scope-or-day-coverage-incomplete')})
test('missing, unsafe or uncertain automated traffic does not establish clean measurement',()=>{const f=completed();f.days[0].guard={state:'unknown',evidenceId:null};assert.equal(summarize(f).windows[0].status,'guard-review-incomplete');f.days[0].guard={state:'unsafe-or-contaminated',evidenceId:'fixture'};assert.equal(summarize(f).windows[0].status,'contaminated');assert.equal(summarize(f).windows[0].programComparison[0].post.ga4DwellEventsPerAdPageView,null)})
test('pre/post aggregate deltas need full same ad scope and definitions; no causality',()=>{const f=completed();f.days.push(...Array.from({length:7},(_,i)=>row('2026-12-'+(15+i),p.productionSha)));assert.equal(summarize(f).windows[0].programComparison[0].changes.clickEvents,0);f.days[7].productionSha=p.sourceSha;assert.equal(summarize(f).windows[0].programComparison[0].changes.clickEvents,null)})
test('same-run successful prior proof is required; not isolated QA or retry',()=>{for(const patch of [{conclusion:'failure'},{run_attempt:2},{head_sha:'b'.repeat(40)},{id:50637314626}]){const f=fixture();Object.assign(f.successfulRun,patch);assert.throws(()=>summarize(f),/successful protected run required/)}})
test('wrong package, scope, prior Worker or live-day mismatch rejected',()=>{for(const patch of [{packageHash:{files:1596,digest:'0'.repeat(64)}},{inspectionSlots:1},{previousVersion:'11111111-1111-1111-1111-111111111111'},{firstFullObservationDayJst:'2026-12-23'}]){const f=fixture();Object.assign(f.publicationReceipt,patch);assert.throws(()=>summarize(f),/receipt|chronology/)}})
test('invalid or future chronology cannot silently open cohort',()=>{const f=fixture();f.publicationReceipt.deployAttemptStartedAtUtc='2026-12-24T14:59:00Z';assert.throws(()=>summarize(f),/chronology/);f.publicationReceipt.deployAttemptStartedAtUtc='2026-02-30T14:59:00Z';assert.throws(()=>summarize(f),/UTC/)})
test('first clean day excludes the entire JST date of full verification even after activation',()=>{
 const f=fixture();f.publicationReceipt.fullLiveVerificationCompletedAtUtc='2026-12-23T15:01:00Z'
 f.days=[row('2026-12-24',p.sourceSha),...Array.from({length:7},(_,i)=>row('2026-12-'+(25+i),p.sourceSha))]
 const r=summarize(f);assert.equal(r.liveDay,'2026-12-23');assert.deepEqual(r.excludedBoundaryDays,{from:'2026-12-22',through:'2026-12-24'})
 assert.equal(r.firstFullPostDay,'2026-12-25');assert.equal(r.windows[0].after.completeDays,7);assert.equal(r.windows[0].after.ga4.programs[0].adPageViews,70)
})
test('noncanonical UTC hour cannot normalize into another deployment date',()=>{
 const f=fixture();f.publicationReceipt.fullLiveVerificationCompletedAtUtc='2026-12-22T24:00:00Z';assert.throws(()=>summarize(f),/Invalid UTC/)
})
