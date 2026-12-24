// Dated, authenticated-account observations from 2026-12-17 JST. No creative
// or tracker is stored here. Application review is intentionally separate from
// the renderer's active campaign/allowlist configuration.
const observedOn = '2026-12-17'
const reviewOn = '2026-12-31'
const refreshedOn = '2026-12-18'
const latestObservedOn = '2026-12-24'
const latestReviewOn = '2027-01-07'
const define = (programId, name, category, event, reward) => Object.freeze({
  programId, name, category, event, reward: Object.freeze(reward),
  snapshotStatus: 'pending', observedOn,
  evidence: '2026-12-17 A8 CarVista提携申請中・プログラム報酬条件画面',
})
const fixed = amountYen => ({kind:'fixed-yen',amountYen})
export const a8ApplicationRegistry = Object.freeze({
  mota: define('s00000000076017','MOTA 車買取','vehicle-sale','出品登録',fixed(2630)),
  ctn: define('s00000025678001','CTN 車一括査定','vehicle-sale','新規査定申込',fixed(5000)),
  insweb: define('s00000000352007','インズウェブ 自動車保険','insurance','自動車保険一括見積もり申込',fixed(1714)),
  tirehood: define('s00000016912001','TIREHOOD','tire','購入',{kind:'percentage',rate:0.03,basis:'税抜購入金額'}),
  calmo: define('s00000019530001','おトクにマイカー 定額カルモくん','lease','通常メディア新規審査通過（ポイントサイト別条件は対象外）',fixed(10526)),
  rakutenCarInspection: define('s00000023648003','楽天Car車検','maintenance','車検実施完了',fixed(750)),
})

const dayMs = 24*60*60*1000
function jstDate(now) {
  if (!Number.isFinite(now)) throw new Error('Invalid application review date')
  return new Date(now+9*60*60*1000).toISOString().slice(0,10)
}
const scopedGuidePath = path => typeof path === 'string' &&
  /^\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path)
const inspectionPath = path => /(?:^|-)inspection(?:-|\.html$)/.test(path?.slice(1)??'')
function categoryIntent(record, row) {
  if (!row || row.category!==record.category || !scopedGuidePath(row.path)) return false
  // The broad maintenance category also covers oil, AdBlue and repairs; those
  // should not be counted as specific car-inspection review candidates.
  return record.category!=='maintenance' || inspectionPath(row.path)
}

// Only use the report's existing intent classifications and exact occupied
// paths. Counts are opportunity *review* counts, never a placement decision.
export function a8ApplicationReport(intentRows, occupiedPaths, {now=Date.now()}={}) {
  if (!Array.isArray(intentRows) || !Array.isArray(occupiedPaths) ||
      intentRows.some(row=>!row || typeof row.path!=='string') ||
      new Set(intentRows.map(row=>row.path)).size!==intentRows.length) throw new Error('Expected unique classified paths')
  const evaluatedDateJst = jstDate(now)
  const refreshed=evaluatedDateJst>=refreshedOn
  const latest=evaluatedDateJst>=latestObservedOn
  const effectiveReviewOn=latest?latestReviewOn:reviewOn
  const snapshotState = evaluatedDateJst < observedOn ? 'snapshot-not-yet-observed' :
    evaluatedDateJst >= effectiveReviewOn ? 'stale-recheck-required' : refreshed ? 'mixed-as-observed' : 'pending-as-observed'
  const occupied = new Set(occupiedPaths)
  const uniqueMatches = new Set()
  const programs = Object.fromEntries(Object.entries(a8ApplicationRegistry).map(([key, record])=>{
    const categoryRows = intentRows.filter(row=>row.category===record.category)
    const matches = categoryRows.filter(row=>categoryIntent(record,row))
    for(const row of matches) uniqueMatches.add(row.path)
    const unoccupied = matches.filter(row=>!occupied.has(row.path))
    // Review queue only: even an unoccupied match can be a non-commercial or
    // otherwise excluded article (e.g. calculators). Do not publish by slug.
    const snapshotStatus=(refreshed&&key==='insweb'||latest&&key==='rakutenCarInspection')?'approved':record.snapshotStatus
    const statusAtEvaluation=snapshotState==='mixed-as-observed'?snapshotStatus+'-as-observed':snapshotState
    return [key,{
      ...record, snapshotStatus, observedOn:latest?latestObservedOn:refreshed?refreshedOn:record.observedOn,
      evidence:latest?'2026-12-24 A8 CarVista正式管理画面（インズウェブ・楽天Car車検承認、他4件申請中）':refreshed?'2026-12-18 A8 CarVista提携状況再確認（インズウェブ承認・他5件申請中）':record.evidence,
      statusAtEvaluation, currentApprovalVerified:false,
      matchingCategoryReviewCount:categoryRows.length,
      specificGuideReviewCount:matches.length,
      unoccupiedSpecificGuideReviewCount:unoccupied.length,
      occupiedSpecificGuideCount:matches.length-unoccupied.length,
      candidateSamples:unoccupied.slice(0,5).map(row=>row.path),
      rewardBasis:'dated-program-terms-not-revenue', observedRewardYen:null,
      publicationAllowed:false,
    }]
  }))
  return {
    basis:'dated-authenticated-application-snapshot-and-editorial-queue',
    evaluatedDateJst, observedOn:latest?latestObservedOn:refreshed?refreshedOn:observedOn, reviewOnJst:effectiveReviewOn,
    snapshotState, pendingAsObservedCount:latest?4:refreshed?5:6, approvedAsObservedCount:latest?2:refreshed?1:0, currentApprovedCount:0,
    uniqueSpecificGuideReviewCount:uniqueMatches.size,
    programCountsMayOverlap:true, programs,
    publicationAllowed:false, outboundRequests:0,
  }
}

const nonempty = value => typeof value==='string' && value.trim().length>0
function timestamp(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return NaN
  const time=Date.parse(value)
  return Number.isFinite(time)&&new Date(time).toISOString()===value.replace('Z','.000Z')?time:NaN
}
function recent(value, now) {
  const time=timestamp(value)
  return Number.isFinite(time)&&Number.isFinite(now)&&time<=now&&now-time<14*dayMs
}
function reviewedEvidence(evidence, record, source, now) {
  return evidence && evidence.programId===record.programId &&
    evidence.site==='https://carvista.jp/' && evidence.source===source &&
    nonempty(evidence.evidenceId) && recent(evidence.checkedAt,now)
}

// Future evidence record structure check. This never proves that evidence was
// actually authenticated; an editor must inspect the original account screen.
// No output enables a campaign, creates links, or approves publication.
// A8 URL reporting usually follows actual publication. An explicit timing from
// authenticated terms is required so we neither submit an unplaced URL early
// nor accidentally treat a required postpublication report as optional.
export function reviewA8ApplicationEvidence(candidate, {now=Date.now(),phase='prepublication'}={}) {
  const {key,approval,terms,scope,submission,liveScope}=candidate??{}
  const record=a8ApplicationRegistry[key]
  const blockers=[]
  if(!record || !Object.hasOwn(a8ApplicationRegistry,key)) return {
    status:'blocked',blockers:['unknown-program'],publicationAllowed:false,outboundRequests:0,
  }
  if(!['prepublication','postpublication'].includes(phase)) blockers.push('unknown-review-phase')
  if(!reviewedEvidence(approval,record,'authenticated-a8-program-status',now) || approval.status!=='approved') blockers.push('current-authenticated-approval-required')
  if(!reviewedEvidence(terms,record,'authenticated-a8-program-details',now) ||
    terms.rewardConditionsReviewed!==true || terms.placementConditionsReviewed!==true ||
    terms.exactIssuedMaterialReviewed!==true) blockers.push('current-terms-and-original-material-review-required')
  const timing=terms?.urlSubmissionTiming
  const timingKnown=['before-publication','after-publication','not-required'].includes(timing)
  if(!timingKnown) blockers.push('authenticated-url-submission-timing-required')
  // The scope record always describes the PRE-publication editorial review.
  if(!reviewedEvidence(scope,record,'editorial-path-review',now) ||
    !categoryIntent(record,scope) || scope.status!=='exact-intent-reviewed' ||
    scope.alreadyOccupied!==false || scope.excluded!==false) blockers.push('exact-unoccupied-page-review-required')

  const acceptedAt=timestamp(submission?.acceptedAt)
  const publishedAt=timestamp(liveScope?.publishedAt)
  const url='https://carvista.jp'+scope?.path
  // At prepublication require submission ONLY when authenticated terms demand
  // prior acceptance. At postpublication every required submission is checked.
  const submissionRequired=timing==='before-publication' ||
    (phase==='postpublication'&&timing==='after-publication')
  if(submissionRequired&&(
    !reviewedEvidence(submission,record,'authenticated-a8-url-submission',now) ||
    !scopedGuidePath(scope?.path) || submission.status!=='accepted' ||
    submission.url!==url || !Number.isFinite(acceptedAt) ||
    acceptedAt>timestamp(submission.checkedAt))) blockers.push('exact-a8-url-submission-evidence-required')

  if(phase==='postpublication') {
    if(!reviewedEvidence(liveScope,record,'live-publication-verification',now) ||
      !scopedGuidePath(scope?.path) || liveScope.status!=='live-verified' ||
      liveScope.url!==url || liveScope.path!==scope.path || liveScope.placementCount!==1 ||
      !Number.isFinite(publishedAt)||publishedAt>timestamp(liveScope.checkedAt)) blockers.push('exact-live-placement-evidence-required')
    if(Number.isFinite(acceptedAt)&&Number.isFinite(publishedAt)&&
      (timing==='before-publication'&&acceptedAt>publishedAt ||
       timing==='after-publication'&&acceptedAt<publishedAt)) blockers.push('url-submission-timing-mismatch')
  }
  return {
    status:blockers.length?'blocked':phase==='prepublication'?'ready-for-separate-scope-review':'ready-for-separate-compliance-review',
    basis:'record-structure-only-not-contract-or-publication-approval',
    phase, urlSubmissionTiming:timingKnown?timing:'unconfirmed',
    postflightObligation:phase!=='prepublication'||!timingKnown?null:
      timing==='after-publication'?'verify-live-placement-and-submit-exact-a8-url-after-publication':'verify-live-placement-after-publication',
    blockers,publicationAllowed:false,outboundRequests:0,
  }
}

