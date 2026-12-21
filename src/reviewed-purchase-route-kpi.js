import {reviewedPurchaseRoutePairs,REVIEWED_ROUTE_SCOPES} from './reviewed-purchase-route-events.js'
import {DAILY_AD_HOST,DAILY_AD_SCOPE,DAILY_AD_GROUPS} from './daily-ga4-ad-observation.js'
export const REVIEWED_ROUTE_REPORT_DEFINITION='ga4-canonical-host-reviewed-route-v2'

const safeDay = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  Number.isFinite(Date.parse(x+'T00:00:00Z')) && new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const count = n => Number.isSafeInteger(n) && n>=0
const safeSum = xs => {const n=xs.reduce((a,b)=>a+b,0);return count(n)?n:null}
const sourcesFor = scope=>[...new Set(reviewedPurchaseRoutePairs(scope).map(x=>x.source))]
// A missing scope field retains the previously supported fixed 40-pair cohort.
// Opt in to extended tracking ONLY for its own verified release, not the fixed candidate.
const scopeOf=release=>Object.hasOwn(release,'scopeId')?release.scopeId:REVIEWED_ROUTE_SCOPES.fixed
// Exact source contents checked on GitHub, not evidence of a live deployment.
// c8c691e has the historical 23/33 cohort, unsupported by this 40+ report.
// 7f541b8 contains exactly the fixed 25/40 routes; ac26d02 and 5c80a1a contain 28/48.
const knownSourceScopes=new Map([
  ['c8c691e7fc47df0e4b6baa8b8884818553fa29d0',null],
  ['7f541b8054e04752da6924e9f15b6b2e7e9e6797',REVIEWED_ROUTE_SCOPES.fixed],
  ['ac26d028925c4f96926db50c59da5def3f9ffb62',REVIEWED_ROUTE_SCOPES.olderFamilyEntry],
  ['5c80a1a74cfdd4c80114b3eee46794fff6c6e98b',REVIEWED_ROUTE_SCOPES.olderFamilyEntry],
])
// Destination classes refer only to the frozen, reviewed 64-slot inventory.
// Membership is not proof that an ad was served or that navigation completed.
const referencePartnerByPath=new Map()
for(const group of DAILY_AD_GROUPS)for(const path of group.paths){
  if(referencePartnerByPath.has(path))throw Error('Ambiguous reference ad destination')
  referencePartnerByPath.set(path,group.partner)
}
const referencePlacement=destination=>referencePartnerByPath.get(destination)??null
const devices = new Set(['desktop','mobile','tablet','unknown'])
const key = (...xs) => JSON.stringify(xs)
const isComplete = r => r?.status==='retrieved' && Array.isArray(r.rows) &&
  r.rowsTruncated===false && r.rowCount===r.rows.length && r.quality?.timezone==='Asia/Tokyo' &&
  r.quality.thresholded===false && r.quality.dataLossFromOtherRow===false && r.quality.samplingMetadataPresent===false

// Date and release reference are supplied by the operator, not authenticated here.
// Exclude deployment day: previous versions could not emit this event.
export function validateReviewedRouteWindow(release,window) {
  if(!release || Object.keys(release).some(k=>!['liveDay','runId','sourceSha','scopeId'].includes(k)) ||
    !Object.values(REVIEWED_ROUTE_SCOPES).includes(scopeOf(release)) ||
    !safeDay(release.liveDay)||typeof release.runId!=='string'||!/^[1-9]\d{0,19}$/.test(release.runId)||
    typeof release.sourceSha!=='string'||! /^[a-f0-9]{40}$/.test(release.sourceSha)||
    !safeDay(window?.start)||!safeDay(window?.end)||window.start<=release.liveDay||window.end<window.start||
    (Date.parse(window.end)-Date.parse(window.start))/86400000>=90)throw Error('Require a verified measurement-release reference and 1–90 full post-release days')
  if(knownSourceScopes.has(release.sourceSha)&&knownSourceScopes.get(release.sourceSha)!==scopeOf(release))
    throw Error('Measurement cohort conflicts with known release source; use the exact reviewed scope and verified deployment evidence')
}
export function reviewedRouteSourceFilter(scope=REVIEWED_ROUTE_SCOPES.fixed) {
  const sources=sourcesFor(scope)
  return {andGroup:{expressions:[
    {filter:{fieldName:'hostName',inListFilter:{values:[DAILY_AD_HOST],caseSensitive:true}}},
    {filter:{fieldName:'pagePath',inListFilter:{values:[...sources],caseSensitive:true}}}
  ]}}
}

// Reports are already sanitized aggregate GA4 rows, never raw click/session IDs.
// Return only reviewed paths and counts, not arbitrary dimension values.
export function summarizeReviewedRouteKpi({release,window,pages,base,joint,destinationRegistered,reportDefinitionId=null}) {
  validateReviewedRouteWindow(release,window)
  const canonicalDefinition=reportDefinitionId===REVIEWED_ROUTE_REPORT_DEFINITION
  const routeScopeId=scopeOf(release), pairs=reviewedPurchaseRoutePairs(routeScopeId)
  const sources=sourcesFor(routeScopeId)
  const parsed=(r,metric,width)=>{
    if(r?.status!=='retrieved'||!Array.isArray(r.rows))return null
    const seen=new Set()
    for(const row of r.rows){
      if(!Array.isArray(row.keys)||row.keys.length!==width||row.keys.some(x=>typeof x!=='string')||
        !count(row.values?.[metric])||seen.has(key(...row.keys)))return null
      seen.add(key(...row.keys))
    }
    return r.rows
  }
  const p=parsed(pages,'screenPageViews',1), b=parsed(base,'eventCount',2),
    j=destinationRegistered===true?parsed(joint,'eventCount',3):null
  const validSourceDevice=r=>sources.includes(r.keys[0])&&devices.has(r.keys[1])
  const validPair=r=>validSourceDevice(r)&&pairs.some(x=>x.source===r.keys[0]&&x.destination===r.keys[2])
  const pKnown=p?.filter(r=>sources.includes(r.keys[0]))??[]
  const bKnown=b?.filter(validSourceDevice)??[]
  const jKnown=j?.filter(validPair)??[]
  const pComplete=!!(p&&isComplete(pages)&&pKnown.length===p.length&&safeSum(pKnown.map(r=>r.values.screenPageViews))!==null)
  const bComplete=!!(b&&isComplete(base)&&bKnown.length===b.length&&safeSum(bKnown.map(r=>r.values.eventCount))!==null)
  const jComplete=!!(j&&isComplete(joint)&&jKnown.length===j.length&&safeSum(jKnown.map(r=>r.values.eventCount))!==null)
  const byCommon=new Map()
  for(const r of jKnown){const k=key(...r.keys.slice(0,2));byCommon.set(k,(byCommon.get(k)??0)+r.values.eventCount)}
  const reconciled=!!(canonicalDefinition&&bComplete&&jComplete&&bKnown.length&&jKnown.length&&byCommon.size===bKnown.length&&
    bKnown.every(r=>byCommon.get(key(...r.keys))===r.values.eventCount))
  const reported=(rows,field)=>rows.length?safeSum(rows.map(x=>x.values[field])):null
  const destinationBreakdownReady=!!(pComplete&&reconciled)
  const breakdown=(matchingPairs,matchingRows)=>({
    reviewedRoutes:matchingPairs.length,
    reportedInternalClicks:destinationBreakdownReady?reported(matchingRows,'eventCount'):null,
  })
  const destinationBreakdown={
    referenceAdScopeId:DAILY_AD_SCOPE,referenceInventoryAuthenticated:false,
    status:destinationBreakdownReady?'reported-internal-events-reconciled':'hold-unreconciled-or-partial',
    inReferenceInventory:breakdown(pairs.filter(x=>referencePlacement(x.destination)),jKnown.filter(r=>referencePlacement(r.keys[2]))),
    outsideReferenceInventory:breakdown(pairs.filter(x=>!referencePlacement(x.destination)),jKnown.filter(r=>!referencePlacement(r.keys[2]))),
    byReferencePartner:DAILY_AD_GROUPS.map(g=>({partner:g.partner,...breakdown(pairs.filter(x=>referencePlacement(x.destination)===g.partner),jKnown.filter(r=>referencePlacement(r.keys[2])===g.partner))})),
    note:'Internal link events by destination membership in the frozen 64-placement reference only. Not arrivals, ad impressions, ad clicks, or conversions; the proposed 65th placement is outside this reference. Absent rows remain null.'
  }
  const perSource=sources.map(source=>{
    const pv=reported(pKnown.filter(r=>r.keys[0]===source),'screenPageViews')
    const events=reported(bKnown.filter(r=>r.keys[0]===source),'eventCount')
    return {source,sourceReportedPv:pv,reportedRouteEvents:events,eventsPerPv:canonicalDefinition&&pComplete&&bComplete&&pv>0&&events!=null?events/pv:null,
      destinations:pairs.filter(x=>x.source===source).map(({destination})=>({destination,referencePartner:referencePlacement(destination),
        reportedEvents:reported(jKnown.filter(r=>r.keys[0]===source&&r.keys[2]===destination),'eventCount'),
        byDevice:Object.fromEntries([...devices].map(d=>[d,reported(jKnown.filter(r=>r.keys[0]===source&&r.keys[1]===d&&r.keys[2]===destination),'eventCount')]))}))}
  })
  const scope='GA4 internal-link event counts; not unique visitors, navigation completion, ad views, affiliate clicks or conversions'
  return {site:'carvista.jp',release:{...release},routeScopeId,window:{start:window.start,end:window.end},scope,releaseReferenceAuthenticated:false,
    reportDefinitionId:canonicalDefinition?REVIEWED_ROUTE_REPORT_DEFINITION:null,reportDefinitionAuthenticated:false,
    status:!p||!b?'unavailable':!canonicalDefinition?'hold-noncanonical-report-definition':!destinationRegistered?'destination-dimension-unverified':!pComplete||!reconciled?'hold-unreconciled-or-partial':'reported-events-reconciled',
    sourceCount:sources.length,routeCount:pairs.length,sourcePvReported:reported(pKnown,'screenPageViews'),routeEventsReported:reported(bKnown,'eventCount'),
    verifiedDestinationEventsReported:reported(jKnown,'eventCount'),
    unrecognizedSourceDeviceEvents:b?reported(b.filter(r=>!validSourceDevice(r)),'eventCount'):null,
    unrecognizedDestinationEvents:j?reported(j.filter(r=>!validPair(r)),'eventCount'):null,
    pageRowsComplete:pComplete,sourceEventRowsComplete:bComplete,destinationRowsComplete:jComplete,
    reportedRowsReconciled:reconciled,destinationBreakdown,perSource,
    note:'Absent rows stay null even with a complete report; repeated events may exceed PV. No causal lift or individual attribution.'}
}

