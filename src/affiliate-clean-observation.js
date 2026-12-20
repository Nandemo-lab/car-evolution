// Aggregate daily provider reports only. The QA mitigation date is not a
// production-release date; never infer people, conversions, or causation.
const PROGRAMS = Object.freeze(['a8_s00000014380003','a8_s00000001263004','a8_s00000000352007'])
export const CLEAN_OBSERVATION_PIN = Object.freeze({
  mitigationDay:'2026-12-20',
  qaRunId:'50637314626',
  sourceSha:'7f541b8054e04752da6924e9f15b6b2e7e9e6797',
  productionSha:'c8c691e7fc47df0e4b6baa8b8884818553fa29d0',
  scopeId:'carvista-1018-64-20261220',
  slots:64,
  partnerIds:PROGRAMS,
})
const gaKeys=['adPageViews','dwellEvents','clickEvents']
const a8Keys=['reportedImpressions','reportedClicks','generatedYen','confirmedYen']
const date = d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d
const sha = s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s)
const id = s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_.-]{0,79}$/.test(s)
const check = (cond,message)=>{if(!cond)throw Error(message)}
const keys=(x,allowed,label)=>check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>allowed.includes(k)), 'Invalid '+label)
const count = n=>n===null || (Number.isSafeInteger(n)&&n>=0)
const sum=(rows,k)=>{if(rows.some(r=>r[k]===null))return null;const total=rows.reduce((a,r)=>a+r[k],0);return Number.isSafeInteger(total)?total:null}
const shift=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
const days=(start,size)=>Array.from({length:size},(_,i)=>shift(start,i))
const missing=metrics=>Object.fromEntries(metrics.map(k=>[k,null]))
const difference=(a,b)=>a!==null&&b!==null?b-a:null
const ratio=(a,b)=>a!==null&&b!==null&&b>0?a/b:null
const nonemptySafeId = s=>id(s)

// Unlike an empty API result, a complete program row with explicit zeroes
// can count as zero. A8 and GA4 data each need an independently settled day.
function validateProvider(input,metrics,dateValue,asOfDate) {
  if(input===null)return null
  keys(input,['definitionId','settledThrough','complete','programs'],'provider report')
  check(nonemptySafeId(input.definitionId),'Invalid report definition')
  check(input.settledThrough===null||(date(input.settledThrough)&&input.settledThrough<asOfDate),'Invalid settlement cutoff')
  check(typeof input.complete==='boolean'&&Array.isArray(input.programs),'Invalid completeness flag')
  const seen=new Set()
  for(const row of input.programs){
    keys(row,['partner',...metrics],'program row')
    check(PROGRAMS.includes(row.partner)&&!seen.has(row.partner),'Unexpected or duplicate partner')
    seen.add(row.partner)
    for(const metric of metrics)check(count(row[metric]),'Missing/invalid '+metric+' (use null for unknown)')
  }
  // A partial report may list only some programs, but cannot establish totals.
  const complete=input.complete&&seen.size===PROGRAMS.length&&input.settledThrough!==null&&input.settledThrough>=dateValue
  return {...input,complete}
}
function validateDay(row, asOfDate){
  keys(row,['day','productionSha','scopeId','guard','ga4','a8'],'daily row')
  check(date(row.day)&&row.day<asOfDate&&sha(row.productionSha)&&id(row.scopeId),'Invalid completed daily scope')
  // "verified-zero" is a human/collector assertion from audited run logs,
  // NOT derived solely from a successful isolated test.
  keys(row.guard,['state','evidenceId'],'guard review')
  check(['verified-zero','unsafe-or-contaminated','unknown'].includes(row.guard.state),'Invalid guard state')
  check(row.guard.state==='unknown'?row.guard.evidenceId===null:id(row.guard.evidenceId),'Missing guard review evidence ID')
  return {...row,ga4:validateProvider(row.ga4,gaKeys,row.day,asOfDate),a8:validateProvider(row.a8,a8Keys,row.day,asOfDate)}
}
function provider(rows,key,metrics){
  if(!rows.length||rows.some(r=>!r?.[key]?.complete))return {complete:false,definitionId:null,programs:PROGRAMS.map(partner=>({partner,...missing(metrics)}))}
  const definitions=new Set(rows.map(r=>r[key].definitionId))
  if(definitions.size!==1)return {complete:false,definitionId:null,programs:PROGRAMS.map(partner=>({partner,...missing(metrics)}))}
  return {complete:true,definitionId:[...definitions][0],programs:PROGRAMS.map(partner=>{
    const input=rows.map(r=>r[key].programs.find(p=>p.partner===partner))
    return {partner,...Object.fromEntries(metrics.map(k=>[k,sum(input,k)]))}
  })}
}
function collectWindow(w, rowsByDay, asOfDate, expectedScope, expectedSource){
  const rows=days(w.start,w.days).map(d=>rowsByDay.get(d))
  const closed=w.end<asOfDate
  const completeDays=rows.filter(Boolean).length
  const sameScope=closed&&completeDays===w.days&&rows.every(r=>r.scopeId===expectedScope&&r.productionSha===expectedSource)
  const guardCounts={verifiedZero:0,unknown:0,unsafe:0,uncollected:w.days-completeDays}
  for(const row of rows.filter(Boolean)){
    if(row.guard.state==='verified-zero')guardCounts.verifiedZero++
    else if(row.guard.state==='unknown')guardCounts.unknown++
    else guardCounts.unsafe++
  }
  // Historical raw aggregates can be retained, but when the scope or
  // production differs they are not the basis for a rate or matched delta.
  const ga4=provider(rows,'ga4',gaKeys),a8=provider(rows,'a8',a8Keys)
  return {...w,closed,completeDays,sameScope,guardCounts,ga4,a8,
    eligibleForCleanReview:closed&&sameScope&&guardCounts.verifiedZero===w.days&&ga4.complete&&a8.complete&&
      ga4.programs.every(r=>gaKeys.every(k=>r[k]!==null))&&a8.programs.every(r=>a8Keys.every(k=>r[k]!==null))}
}
export function summarizeAffiliateCleanObservation(input){
  keys(input,['site','timezone','asOfDate','mitigationDay','qaRunId','sourceSha','productionSha','scopeId','days'],'observation')
  const p=CLEAN_OBSERVATION_PIN
  check(input.site==='carvista.jp'&&input.timezone==='Asia/Tokyo'&&date(input.asOfDate)&&input.asOfDate>=p.mitigationDay&&
    input.mitigationDay===p.mitigationDay&&input.qaRunId===p.qaRunId&&input.sourceSha===p.sourceSha&&input.productionSha===p.productionSha&&input.scopeId===p.scopeId,'Unrecognized operational mitigation scope')
  check(Array.isArray(input.days),'Daily aggregates required')
  const rowsByDay=new Map()
  for(const raw of input.days){const r=validateDay(raw,input.asOfDate);check(!rowsByDay.has(r.day),'Duplicate day');rowsByDay.set(r.day,r)}
  const windows=[7,28].map(size=>{
    const before=collectWindow({start:shift(p.mitigationDay,-size),end:shift(p.mitigationDay,-1),days:size},rowsByDay,input.asOfDate,p.scopeId,p.productionSha)
    const after=collectWindow({start:shift(p.mitigationDay,1),end:shift(p.mitigationDay,size),days:size},rowsByDay,input.asOfDate,p.scopeId,p.productionSha)
    const gaComparable=before.sameScope&&after.sameScope&&before.ga4.complete&&after.ga4.complete&&before.ga4.definitionId===after.ga4.definitionId
    const a8Comparable=before.sameScope&&after.sameScope&&before.a8.complete&&after.a8.complete&&before.a8.definitionId===after.a8.definitionId
    const programComparison=PROGRAMS.map((partner,i)=>{
      const bG=before.ga4.programs[i],aG=after.ga4.programs[i],bA=before.a8.programs[i],aA=after.a8.programs[i]
      return {partner,changes:{
        ...Object.fromEntries(gaKeys.map(k=>[k,gaComparable?difference(bG[k],aG[k]):null])),
        ...Object.fromEntries(a8Keys.map(k=>[k,a8Comparable?difference(bA[k],aA[k]):null])),
      },post:{
        // A8's reported tracking impressions / current ad-page PV is an
        // aggregate discrepancy diagnostic; never a human visibility rate.
        reportedImpressionsPerAdPageView:after.eligibleForCleanReview?ratio(aA.reportedImpressions,aG.adPageViews):null,
        a8MinusGa4ClickEvents:after.eligibleForCleanReview?difference(aG.clickEvents,aA.reportedClicks):null,
      }}
    })
    return {days:size,before,after,matchingDefinitions:{ga4:gaComparable,a8:a8Comparable},programComparison,
      status:after.eligibleForCleanReview?'eligible-for-human-review':!after.closed?'post-window-not-complete':
        !after.sameScope?'scope-or-day-coverage-incomplete':after.guardCounts.unsafe>0?'contaminated':
        after.guardCounts.verifiedZero!==size?'guard-review-incomplete':'provider-data-incomplete'}
  })
  return {site:input.site,timezone:input.timezone,asOfDate:input.asOfDate,mitigationDay:p.mitigationDay,
    firstFullPostDay:shift(p.mitigationDay,1),productionSha:p.productionSha,
    scopeId:p.scopeId,qaRunId:p.qaRunId,windows,normalizationDetermined:false,
    caveat:'Operations guard cohort, not a site release. Do not infer human impressions, individual attribution or causation. A changed production or ad scope starts a distinct cohort; this wrapper does not authenticate reports.',
    outboundRequests:0}
}
