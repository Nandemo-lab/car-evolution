import assert from 'node:assert/strict'
import test from 'node:test'
import { a8ApplicationRegistry, a8ApplicationReport, reviewA8ApplicationEvidence } from '../src/a8-application-review.js'
import { opportunityReport } from '../src/affiliate-planning.js'
import { selectManagedAffiliate } from '../src/managed-affiliate.js'

const now=Date.parse('2026-12-17T06:00:00Z')
const at='2026-12-17T01:00:00Z'
test('authenticated pending snapshot retains all six exact IDs, events and terms, without reporting earnings',()=>{
  const expected = {
    mota:['s00000000076017','出品登録',2630],
    ctn:['s00000025678001','新規査定申込',5000],
    insweb:['s00000000352007','自動車保険一括見積もり申込',1714],
    tirehood:['s00000016912001','購入',0.03],
    calmo:['s00000019530001','通常メディア新規審査通過（ポイントサイト別条件は対象外）',10526],
    rakutenCarInspection:['s00000023648003','車検実施完了',750],
  }
  const report=a8ApplicationReport([],[],{now})
  assert.equal(report.pendingAsObservedCount,6)
  assert.equal(report.currentApprovedCount,0)
  assert.equal(report.snapshotState,'pending-as-observed')
  for(const [key,[id,event,reward]] of Object.entries(expected)) {
    const r=report.programs[key]
    assert.equal(r.programId,id)
    assert.equal(r.event,event)
    assert.equal(r.reward.kind==='percentage'?r.reward.rate:r.reward.amountYen,reward)
    assert.equal(r.statusAtEvaluation,'pending-as-observed')
    assert.equal(r.currentApprovalVerified,false)
    assert.equal(r.publicationAllowed,false)
    assert.equal(r.observedRewardYen,null)
  }
  assert.equal(report.programs.tirehood.reward.basis,'税抜購入金額')
  assert.equal(report.publicationAllowed,false)
  assert.equal(report.outboundRequests,0)
})
test('existing intent classification and occupied paths feed separate, overlapping review counts',()=>{
  const paths=['/cars/noah.html','/trade-in-vs-separate-sale.html','/repair-before-selling-car-as-is-replacement-cost.html',
    '/car-insurance-deductible-compare.html','/tire-wheel-cost.html','/car-lease-budget.html',
    '/car-inspection-budget.html','/adblue-maintenance-guide.html','/privacy.html']
  const report=opportunityReport(paths,{now:Date.parse('2026-12-24T01:15:43Z')}).pendingApplications
  for(const key of ['mota','ctn']) {
    assert.equal(report.programs[key].matchingCategoryReviewCount,3)
    assert.equal(report.programs[key].specificGuideReviewCount,2)
    assert.equal(report.programs[key].occupiedSpecificGuideCount,1)
    assert.equal(report.programs[key].unoccupiedSpecificGuideReviewCount,1)
  }
  assert.equal(report.programCountsMayOverlap,true)
  assert.equal(report.uniqueSpecificGuideReviewCount,6)
  assert.equal(report.programs.rakutenCarInspection.matchingCategoryReviewCount,2)
  assert.equal(report.programs.rakutenCarInspection.specificGuideReviewCount,1)
  assert.deepEqual(report.programs.rakutenCarInspection.candidateSamples,['/car-inspection-budget.html'])
  for(const path of ['/trade-in-vs-separate-sale.html','/car-insurance-deductible-compare.html','/tire-wheel-cost.html',
    '/car-lease-budget.html','/car-inspection-budget.html','/adblue-maintenance-guide.html']) assert.equal(selectManagedAffiliate(path,{now}),null)
  assert.throws(()=>a8ApplicationReport([{path:paths[0]},{path:paths[0]}],[],{now}))
})
test('JST snapshot date boundaries never convert pending or stale to active',()=>{
  for(const [date,state] of [['2026-12-16T14:59:59Z','snapshot-not-yet-observed'],
    ['2026-12-16T15:00:00Z','pending-as-observed'], ['2026-12-30T14:59:59Z','mixed-as-observed'],
    ['2026-12-30T15:00:00Z','mixed-as-observed'], ['2027-01-06T15:00:00Z','stale-recheck-required']]) {
    const result=a8ApplicationReport([],[],{now:Date.parse(date)})
    assert.equal(result.snapshotState,state)
    for(const program of Object.values(result.programs)) assert.equal(program.publicationAllowed,false)
  }
})
function fixture() {
  const programId=a8ApplicationRegistry.rakutenCarInspection.programId
  const base={programId,site:'https://carvista.jp/',evidenceId:'synthetic-fixture-only',checkedAt:at}
  return {key:'rakutenCarInspection',
    approval:{...base,source:'authenticated-a8-program-status',status:'approved'},
    terms:{...base,source:'authenticated-a8-program-details',rewardConditionsReviewed:true,placementConditionsReviewed:true,exactIssuedMaterialReviewed:true,urlSubmissionTiming:'before-publication'},
    scope:{...base,source:'editorial-path-review',path:'/car-inspection-budget.html',category:'maintenance',
      status:'exact-intent-reviewed',alreadyOccupied:false,excluded:false},
    submission:{...base,source:'authenticated-a8-url-submission',status:'accepted',url:'https://carvista.jp/car-inspection-budget.html',acceptedAt:'2026-12-17T00:00:00Z'},
  }
}
test('pending, missing, stale, wrong program/site/URL or incomplete terms cannot pass evidence precheck',()=>{
  for(const change of [
    r=>r.key='unknown',
    r=>r.key='__proto__',
    r=>r.approval.status='pending',
    r=>r.approval.status='declined',
    r=>r.approval.source='screenshot-unverified',
    r=>r.approval.checkedAt='2026-12-03T06:00:00Z',
    r=>r.approval.checkedAt='2026-12-17T06:01:00Z',
    r=>r.approval.programId='different-id',
    r=>r.approval.site='https://other.example/',
    r=>r.terms.rewardConditionsReviewed=false,
    r=>r.terms.placementConditionsReviewed=false,
    r=>r.terms.exactIssuedMaterialReviewed=false,
    r=>delete r.terms.urlSubmissionTiming,
    r=>r.terms.urlSubmissionTiming='unknown',
    r=>r.scope.status='slug-only',
    r=>r.scope.path='/adblue-maintenance-guide.html',
    r=>r.scope.category='tire',
    r=>r.scope.alreadyOccupied=true,
    r=>r.scope.excluded=true,
    r=>r.submission.status='waiting',
    r=>r.submission.checkedAt='2026-12-02T06:00:00Z',
    r=>r.submission.url='https://carvista.jp/other.html',
    r=>r.submission.url+='?tracker=example',
    r=>r.submission.programId='other-id',
    r=>delete r.submission,
    r=>delete r.submission.acceptedAt,
    r=>r.submission.acceptedAt='2026-12-17T02:00:00Z',
  ]) {
    const r=fixture()
    change(r)
    const result=reviewA8ApplicationEvidence(r,{now})
    assert.equal(result.status,'blocked',String(change))
    assert.equal(result.publicationAllowed,false)
    assert.ok(result.blockers.length)
  }
  assert.equal(reviewA8ApplicationEvidence(null,{now}).status,'blocked')
})
test('complete synthetic evidence is only ready for separate manual scope review, not publication',()=>{
  const result=reviewA8ApplicationEvidence(fixture(),{now})
  assert.equal(result.status,'ready-for-separate-scope-review')
  assert.equal(result.publicationAllowed,false)
  assert.equal(result.outboundRequests,0)
  assert.deepEqual(result.blockers,[])
  assert.doesNotMatch(JSON.stringify(result),/https:|a8mat=|synthetic-fixture-only/)
})


test('after-publication and no-report terms do not require submission of a nonexistent placement',()=>{
  for(const timing of ['after-publication','not-required']) {
    const r=fixture()
    r.terms.urlSubmissionTiming=timing
    delete r.submission
    const result=reviewA8ApplicationEvidence(r,{now})
    assert.equal(result.status,'ready-for-separate-scope-review')
    assert.equal(result.publicationAllowed,false)
    assert.equal(result.postflightObligation,timing==='after-publication'?
      'verify-live-placement-and-submit-exact-a8-url-after-publication':'verify-live-placement-after-publication')
  }
})
function withLive(timing='after-publication') {
  const r=fixture()
  r.terms.urlSubmissionTiming=timing
  r.liveScope={programId:r.approval.programId,site:'https://carvista.jp/',
    source:'live-publication-verification',evidenceId:'live-synthetic',checkedAt:at,
    path:r.scope.path,url:'https://carvista.jp'+r.scope.path,status:'live-verified',placementCount:1,
    publishedAt:'2026-12-17T00:30:00Z'}
  if(timing==='after-publication') r.submission.acceptedAt='2026-12-17T00:45:00Z'
  if(timing==='not-required') delete r.submission
  return r
}

test('postpublication evidence requires the exact live placement and accepted URL for required timing',()=>{
  for(const timing of ['before-publication','after-publication','not-required']) {
    const result=reviewA8ApplicationEvidence(withLive(timing),{now,phase:'postpublication'})
    assert.equal(result.status,'ready-for-separate-compliance-review')
    assert.equal(result.postflightObligation,null)
    assert.equal(result.publicationAllowed,false)
    assert.equal(result.outboundRequests,0)
  }
  for(const change of [
    r=>delete r.liveScope,
    r=>delete r.submission,
    r=>r.liveScope.status='staged-not-live',
    r=>r.liveScope.url='https://carvista.jp/other.html',
    r=>r.liveScope.path='/other.html',
    r=>r.liveScope.placementCount=2,
    r=>r.liveScope.publishedAt='2026-12-17T02:00:00Z',
    r=>r.submission.url='https://carvista.jp/other.html',
    r=>r.submission.acceptedAt='2026-12-17T00:00:00Z',
    r=>r.terms.urlSubmissionTiming='before-publication',
    r=>delete r.terms.urlSubmissionTiming,
  ]) {
    const r=withLive()
    change(r)
    const result=reviewA8ApplicationEvidence(r,{now,phase:'postpublication'})
    assert.equal(result.status,'blocked',String(change))
    assert.equal(result.publicationAllowed,false)
  }
  assert.equal(reviewA8ApplicationEvidence(fixture(),{now,phase:'other'}).status,'blocked')
})


test('12/18 dated refresh records five pending and one approved without authorizing new ads',()=>{
  const report=a8ApplicationReport([],[],{now:Date.parse('2026-12-18T13:00:00Z')})
  assert.equal(report.pendingAsObservedCount,5)
  assert.equal(report.approvedAsObservedCount,1)
  assert.equal(report.currentApprovedCount,0)
  assert.equal(report.programs.insweb.statusAtEvaluation,'approved-as-observed')
  assert.equal(report.programs.insweb.snapshotStatus,'approved')
  assert.equal(report.programs.insweb.publicationAllowed,false)
  assert.equal(report.programs.mota.statusAtEvaluation,'pending-as-observed')
})

test('December 24 authenticated snapshot shows two approved and four pending, but authorizes no publication',()=>{
 const report=a8ApplicationReport([],[],{now:Date.parse('2026-12-24T01:15:43Z')})
 assert.equal(report.approvedAsObservedCount,2)
 assert.equal(report.pendingAsObservedCount,4)
 assert.equal(report.programs.rakutenCarInspection.statusAtEvaluation,'approved-as-observed')
 assert.equal(report.programs.rakutenCarInspection.publicationAllowed,false)
 assert.equal(report.currentApprovedCount,0)
})
