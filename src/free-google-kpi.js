import {collectDailyGa4AdObservation,validateDailyAdRequest,DAILY_AD_GA4_PROPERTY} from './daily-ga4-ad-observation.js'
import {reviewedRouteSourceFilter,summarizeReviewedRouteKpi,validateReviewedRouteWindow,REVIEWED_ROUTE_REPORT_DEFINITION} from './reviewed-purchase-route-kpi.js'
// CarVista only. No browser cookies, no writes to Google, no third-party services.
export const CARVISTA_SITE = 'https://carvista.jp/'
export const CARVISTA_GA4_PROPERTY = DAILY_AD_GA4_PROPERTY
const GSC='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(CARVISTA_SITE)+'/searchAnalytics/query'
const GA='https://analyticsdata.googleapis.com/v1beta/properties/'+CARVISTA_GA4_PROPERTY
const INSPECT='https://searchconsole.googleapis.com/v1/urlInspection/index:inspect'
export const AFFILIATE_EVENTS=['click_vehicle_valuation','click_used_car_search','click_auto_insurance_quote','click_vehicle_inspection_quote','view_legacy_affiliate','view_managed_affiliate']
const DAY=86400000
const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
export function calendarWindow(end,days) {
  if(!day(end)||![7,28,90].includes(days))throw Error('Use a valid settled end date and 7, 28, or 90 days')
  return {start:new Date(Date.parse(end+'T00:00:00Z')-(days-1)*DAY).toISOString().slice(0,10),end,days}
}
export function monthWindow(month) {
  if(typeof month!=='string'||!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month))throw Error('Use YYYY-MM')
  const start=month+'-01',next=new Date(start+'T00:00:00Z')
  next.setUTCMonth(next.getUTCMonth()+1);next.setUTCDate(0)
  return {start,end:next.toISOString().slice(0,10)}
}
const number=(v)=>((typeof v==='string'&&v.trim()!=='')||typeof v==='number') ? (Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null):null
const int=v=>{const n=number(v);return Number.isSafeInteger(n)?n:null}
const fields=(r,dims,metrics)=>({keys:dims.map((_,i)=>r.dimensionValues?.[i]?.value??null),values:Object.fromEntries(metrics.map((k,i)=>[k,int(r.metricValues?.[i]?.value)]))})
const unavailable=(reason)=>({status:'unavailable',reason})
function safeToken(token){return typeof token==='string'&&token.length>0&&!/\s/.test(token)}
function reader(token,fetcher){
  let stopped=null
  return async (url,body)=>{
    if(!safeToken(token))return unavailable('authorization-not-configured')
    if(stopped)return unavailable(stopped)
    try{
      const response=await fetcher(url,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),redirect:'error',signal:AbortSignal.timeout(15000)})
      if(!response.ok){
        const reason=response.status===401?'authorization-expired-or-invalid':response.status===403?'authorization-or-permission':response.status===429?'rate-limit':response.status>=500?'provider-unavailable':'request-rejected'
        if([401,403,429].includes(response.status)||response.status>=500)stopped=reason
        return unavailable(reason)
      }
      return {status:'retrieved',data:await response.json()}
    }catch{stopped='network-or-invalid-response';return unavailable(stopped)}
  }
}
function gscRows(data,dims){
  if(!data||typeof data!=='object'||(data.rows!==undefined&&!Array.isArray(data.rows)))return unavailable('invalid-response')
  const rows=(data.rows??[]).map(r=>({keys:Array.isArray(r.keys)?r.keys:[],clicks:int(r.clicks),impressions:int(r.impressions),ctr:number(r.ctr),position:number(r.position)}))
  if(rows.some(r=>r.keys.length!==dims.length||r.keys.some(k=>typeof k!=='string')||Object.values(r).slice(1).some(x=>x===null)||r.ctr>1))return unavailable('invalid-response')
  if(!dims.length&&rows.length>1)return unavailable('invalid-response')
  return {status:'retrieved',rows,coverage:dims.length?'top-rows-not-exhaustive':rows.length===1?'reported-total':'no-reported-total',total:dims.length===0?(rows[0]??null):null}
}
function gaRows(data,dims,metrics){
  if(!data||typeof data!=='object'||(data.rows!==undefined&&!Array.isArray(data.rows)))return unavailable('invalid-response')
  const rows=(data.rows??[]).map(r=>fields(r,dims,metrics))
  if(rows.some(r=>r.keys.some(k=>k===null||typeof k!=='string')||Object.values(r.values).some(v=>v===null)))return unavailable('invalid-response')
  if(!dims.length&&rows.length>1)return unavailable('invalid-response')
  const rowCount=int(data.rowCount)
  if(rowCount!==null&&rowCount<rows.length)return unavailable('invalid-response')
  return {status:'retrieved',rows,total:!dims.length?(rows[0]?.values??null):null,rowCount,returnedRowCount:rows.length,rowsTruncated:rowCount===null?null:rowCount>rows.length,
    coverage:dims.length?'reported-rows-not-exhaustive':rows.length?'reported-total':'no-reported-total',
    quality:{timezone:data.metadata?.timeZone??null,thresholded:data.metadata?.subjectToThresholding??null,dataLossFromOtherRow:data.metadata?.dataLossFromOtherRow??null,samplingMetadataPresent:Array.isArray(data.metadata?.samplingMetadatas)&&data.metadata.samplingMetadatas.length>0},
    quotaRemaining:int(data.propertyQuota?.tokensPerDay?.remaining)}
}
const map=(r,f)=>r.status==='retrieved'?f(r.data):r
const safePath=p=>typeof p==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(p)
// No additional API requests. These are reported GA4 event counts, never A8
// impressions/clicks or conversions. Unknown buckets remain unattributable.
const attributionDimensions=['customEvent:partner','customEvent:placement','customEvent:placement_slot']
const bucket=value=>typeof value!=='string'||!value.trim()||/^\((?:not set|other)\)$/i.test(value.trim())
const validEventRows=(report,width)=>{
  if(report?.status!=='retrieved'||!Array.isArray(report.rows))return false
  const seen=new Set()
  for(const row of report.rows){
    if(!Array.isArray(row.keys)||row.keys.length!==width||row.keys.some(k=>typeof k!=='string')||!AFFILIATE_EVENTS.includes(row.keys[0])||!Number.isSafeInteger(row.values?.eventCount)||row.values.eventCount<0)return false
    const id=JSON.stringify(row.keys)
    if(seen.has(id))return false
    seen.add(id)
  }
  return true
}
const boundedReport=report=>report.rowsTruncated===false&&report.rowCount===report.rows.length&&report.quality?.thresholded!==true&&report.quality?.dataLossFromOtherRow!==true&&report.quality?.samplingMetadataPresent!==true
export function summarizeGa4AffiliateAttribution(base,placement,dimensions=[]){
  const scope='GA4 reported events only; neither A8 counts nor ad attribution or conversion'
  if(!Array.isArray(dimensions)||dimensions.some(x=>!attributionDimensions.includes(x))||new Set(dimensions).size!==dimensions.length)return {status:'unavailable',reason:'invalid-placement-dimensions',scope,events:null}
  if(!validEventRows(base,3))return {status:'unavailable',reason:'base-event-report-unavailable-or-invalid',scope,events:null}
  const hasJoint=dimensions.length>0&&validEventRows(placement,3+dimensions.length)
  const safeSum=rows=>{const n=rows.reduce((sum,row)=>sum+row.values.eventCount,0);return Number.isSafeInteger(n)?n:null}
  const bounded=hasJoint&&boundedReport(base)&&boundedReport(placement)
  const events=AFFILIATE_EVENTS.map(event=>{
    const b=base.rows.filter(r=>r.keys[0]===event),j=hasJoint?placement.rows.filter(r=>r.keys[0]===event):[]
    const baseCount=b.length?safeSum(b):null,jointCount=j.length?safeSum(j):null
    const unattributable=Object.fromEntries(attributionDimensions.map(dim=>{
      const i=dimensions.indexOf(dim)
      return [dim.slice('customEvent:'.length),!j.length||i<0?null:safeSum(j.filter(row=>bucket(row.keys[3+i])))]
    }))
    // Reconcile the actual common page/device keys, not merely event totals.
    const commonKey=r=>JSON.stringify(r.keys.slice(0,3))
    const aggregated=new Map()
    for(const row of j){const key=commonKey(row);aggregated.set(key,(aggregated.get(key)||0)+row.values.eventCount)}
    const reconciled=!!(bounded&&b.length&&j.length&&baseCount!==null&&baseCount===jointCount&&b.length===aggregated.size&&b.every(row=>aggregated.get(commonKey(row))===row.values.eventCount))
    const allKnown=dimensions.length===3&&j.length?safeSum(j.filter(row=>!row.keys.slice(1).some(bucket))):null
    return {event,baseReportedCount:baseCount,jointReportedCount:jointCount,unattributableReportedByDimension:unattributable,
      fullySpecifiedJointReportedCount:allKnown,reportedRowsReconciled:reconciled,
      nextAction:!b.length?'not-reported-do-not-assume-zero':!hasJoint?'joint-report-unavailable':!reconciled?'hold-unreconciled-or-partial-rows':dimensions.length!==3?'verify-registered-dimensions':allKnown!==jointCount?'review-missing-dimensions-without-test-click':'observe-post-release-no-effect-claim'}
  })
  return {status:hasJoint?'reported-rows':'base-report-only',dimensions,scope,events,completeEventInventoryProven:false,conversionDetermined:false}
}
export async function collectCarvistaGoogle({gscEnd,ga4End,gscToken,ga4Token,inspectPaths=[],includeDetails=true,month=null,asOfDate=null,ga4SettledThrough=null,probeOnly=false,ga4Only=false,ga4DetailsStart=null,reviewedRouteRelease=null,dailyAdObservation=false,fetcher=fetch}={}){
  if(typeof dailyAdObservation!=='boolean')throw Error('Invalid daily ad observation flag')
  if(dailyAdObservation){
    if(ga4DetailsStart===null||!includeDetails||probeOnly)throw Error('Daily ad observation requires explicit detail dates')
    validateDailyAdRequest({start:ga4DetailsStart,end:ga4End},asOfDate,ga4SettledThrough)
  }
  if(reviewedRouteRelease!==null){
    if(ga4DetailsStart===null||!includeDetails||probeOnly)throw Error('Reviewed route measurement requires explicit post-release detail dates')
    validateReviewedRouteWindow(reviewedRouteRelease,{start:ga4DetailsStart,end:ga4End})
  }
  if(ga4DetailsStart!==null&&(!includeDetails||probeOnly||!day(ga4DetailsStart)||!day(ga4End)||ga4DetailsStart>ga4End||(Date.parse(ga4End)-Date.parse(ga4DetailsStart))/DAY>=90))throw Error('GA4 detail window must have 1–90 days and enabled details')
  if(typeof ga4Only!=='boolean'||ga4Only&&(gscEnd!=null||inspectPaths?.length))throw Error('GA4-only excludes GSC dates and inspection')
  const held=()=>({status:'skipped',reason:'owner-paused-gsc-api'})
  if(typeof probeOnly!=='boolean'||probeOnly&&(month!==null||inspectPaths?.length))throw Error('Probe only allows two verified read requests')
  if(!Array.isArray(inspectPaths)||inspectPaths.length>10||inspectPaths.some(p=>!safePath(p))||new Set(inspectPaths).size!==inspectPaths.length)throw Error('At most ten distinct canonical CarVista paths')
  if(month!==null&&(!day(asOfDate)||(ga4SettledThrough!==null&&(!day(ga4SettledThrough)||ga4SettledThrough>=asOfDate))))throw Error('Completed monthly export requires as-of date and optional verified GA4 settled-through cutoff')
  const windows=(probeOnly?[7]:[7,28,90]).map(n=>({gsc:ga4Only?null:calendarWindow(gscEnd,n),ga4:calendarWindow(ga4End,n)}))
  const g=reader(ga4Only?null:gscToken,fetcher),a=reader(ga4Token,fetcher)
  const query=async(w,dims=[])=>ga4Only?held():map(await g(GSC,{startDate:w.start,endDate:w.end,type:'web',dataState:'final',dimensions:dims,rowLimit:dims.length?1000:1}),data=>gscRows(data,dims))
  const run=async(w,dims=[],metrics=['screenPageViews','activeUsers','eventCount'],filter)=>map(await a(GA+'/runReport',{dateRanges:[{startDate:w.start,endDate:w.end}],dimensions:dims.map(name=>({name})),metrics:metrics.map(name=>({name})),limit:dims.length?'1000':'1',returnPropertyQuota:true,...(filter?{dimensionFilter:filter}:{})}),data=>gaRows(data,dims,metrics))
  const result={version:2,probeOnly,providerScope:ga4Only?'ga4-only':'gsc-and-ga4',heldSources:ga4Only?['gsc']:[],site:CARVISTA_SITE,source:'official-google-api',ga4Property:CARVISTA_GA4_PROPERTY,gscTimeZone:'America/Los_Angeles',gscFinalOnly:true,ga4MayBeProvisional:true,periods:[],details:null,inspection:[],monthly:null}
  for(const w of windows)result.periods.push({days:w.ga4.days,gsc:{window:w.gsc,...await query(w.gsc)},ga4:{window:w.ga4,...await run(w.ga4)}})
  if(month!==null){
    const w=monthWindow(month)
    if(w.end>=asOfDate)result.monthly={period:month,window:w,status:'window-not-closed',input:null}
    else {
      const gsc=ga4Only?held():gscEnd>=w.end?await query(w):unavailable('not-through-month-end')
      const ga4=ga4End>=w.end?await run(w):unavailable('not-through-month-end')
      result.monthly={period:month,window:w,status:'collected',gsc,ga4,input:monthlyGoogleInput({month,gsc,ga4,asOfDate,gscSettledThrough:ga4Only?null:gscEnd,ga4SettledThrough})}
    }
  }
  const w=windows[1]
  if(includeDetails&&!probeOnly){
    // Rolling totals retain their original windows. A post-release comparison
    // can request one explicit detail window without altering GSC or totals.
    const gw=ga4DetailsStart===null?w.ga4:{start:ga4DetailsStart,end:ga4End,days:(Date.parse(ga4End)-Date.parse(ga4DetailsStart))/DAY+1}
    const gscPages=await query(w.gsc,['page']),gscQueries=await query(w.gsc,['query'])
    // One bounded joint report supports intent review; GSC top rows omit other queries.
    const gscPageQueries=await query(w.gsc,['page','query'])
    const ga4Pages=await run(gw,['pagePath'],['screenPageViews'])
    const ga4PageDevices=await run(gw,['pagePath','deviceCategory'],['screenPageViews'])
    const md=await a(GA+'/metadata')
    const names=md.status==='retrieved'&&Array.isArray(md.data?.dimensions)?md.data.dimensions.map(x=>x.apiName):[]
    const optional=['customEvent:partner','customEvent:placement','customEvent:placement_slot'].filter(x=>names.includes(x))
    const filter={filter:{fieldName:'eventName',inListFilter:{values:AFFILIATE_EVENTS,caseSensitive:true}}}
    const eventDims=['eventName','pagePath','deviceCategory']
    const ga4Events=await run(gw,eventDims,['eventCount'],filter)
    const ga4PlacementEvents=optional.length?await run(gw,[...eventDims,...optional],['eventCount'],filter):unavailable('custom-dimensions-not-verified')
    const calculationRegistered=names.includes('customEvent:calculation_scope')
    const ga4CalculationEvents=calculationRegistered?await run(gw,['eventName','customEvent:calculation_scope'],['eventCount']):unavailable('custom-dimensions-not-verified')
    result.details={gscWindow:w.gsc,ga4Window:gw,gscPages,gscQueries,gscPageQueries,ga4Pages,ga4PageDevices,ga4Events,ga4PlacementEvents,ga4CalculationEvents,ga4PlacementCoverage:summarizeGa4AffiliateAttribution(ga4Events,ga4PlacementEvents,optional),placementDimensions:optional,calculationRegistered,metadataStatus:md.status,metadataReason:md.reason??null}
    // Existing read-only collector, opt-in, one set of bounded daily queries.
    // No new scheduled job, no A8 request, no guess for an absent row.
    if(dailyAdObservation)result.details.dailyGa4AdObservation=await collectDailyGa4AdObservation({run,window:gw,asOfDate,settledThrough:ga4SettledThrough,partnerRegistered:names.includes('customEvent:partner')})
    // Opt-in only after the separate instrumentation has passed production
    // QA. Keep route events out of the affiliate event filter and totals.
    if(reviewedRouteRelease!==null){
      const sourceFilter=reviewedRouteSourceFilter(reviewedRouteRelease.scopeId)
      const routeFilter={andGroup:{expressions:[sourceFilter,{filter:{fieldName:'eventName',stringFilter:{matchType:'EXACT',value:'open_reviewed_purchase_route',caseSensitive:true}}}]}}
      const dims=['pagePath','deviceCategory']
      const pages=await run(gw,['pagePath'],['screenPageViews'],sourceFilter)
      const base=await run(gw,dims,['eventCount'],routeFilter)
      const destinationRegistered=names.includes('customEvent:destination')
      const joint=destinationRegistered?await run(gw,[...dims,'customEvent:destination'],['eventCount'],routeFilter):unavailable('custom-dimensions-not-verified')
      result.details.reviewedPurchaseRoutes=summarizeReviewedRouteKpi({release:reviewedRouteRelease,window:gw,pages,base,joint,destinationRegistered,reportDefinitionId:REVIEWED_ROUTE_REPORT_DEFINITION})
    }

  }
  for(const path of inspectPaths){
    const r=await g(INSPECT,{inspectionUrl:new URL(path,CARVISTA_SITE).href,siteUrl:CARVISTA_SITE,languageCode:'ja-JP'})
    result.inspection.push({path,...map(r,data=>{const x=data?.inspectionResult?.indexStatusResult;return x?{status:'retrieved',verdict:x.verdict??null,coverageState:x.coverageState??null,indexingState:x.indexingState??null,lastCrawlTime:x.lastCrawlTime??null}:unavailable('no-index-status')})})
  }
  result.health=acquisitionHealth(result)
  return result
}

/** Bridge only exact completed calendar months to existing monetization-kpi.
 * GSC dates use Pacific Time; do not mislabel them as Asia/Tokyo.
 * Manual A8/AdSense/cost data must be merged only after independent verification.
 */
export function monthlyGoogleInput({month,gsc,ga4,asOfDate,gscSettledThrough,ga4SettledThrough=null}){
  const w=monthWindow(month)
  if(!day(asOfDate)||w.end>=asOfDate||(gscSettledThrough===null?gsc?.status!=='skipped':!day(gscSettledThrough)||gscSettledThrough>=asOfDate)||(ga4SettledThrough!==null&&(!day(ga4SettledThrough)||ga4SettledThrough>=asOfDate)))throw Error('Unclosed or unverified source date')
  const g=gsc?.status==='retrieved'&&gsc.coverage==='reported-total'?gsc.total:null
  const a=ga4?.status==='retrieved'&&ga4.coverage==='reported-total'&&ga4.quality?.thresholded!==true&&ga4.quality?.dataLossFromOtherRow!==true&&ga4.quality?.samplingMetadataPresent!==true?ga4.total:null
  const coverage=(timezone,settledThrough,definitionId)=>({...w,timezone,asOfDate,settledThrough,definitionId})
  return {site:'carvista.jp',period:month,pageViews:a?.screenPageViews??null,ga4Users:a?.activeUsers??null,gscClicks:g?.clicks??null,gscImpressions:g?.impressions??null,gscAveragePosition:g?.position>=1?g.position:null,ga4AffiliateRows:null,ga4ExportComplete:false,a8Programs:null,a8ExportComplete:false,adsenseConfirmedYen:null,operatingCostYen:null,monthlyCoverage:{
    gsc:g?coverage('America/Los_Angeles',gscSettledThrough,'gsc_web_final_pacific_v1'):null,
    ga4:a?coverage(ga4.quality?.timezone??null,ga4SettledThrough,'ga4_pageviews_active_users_v1'):null
  }}
}


/** Data-health signal only: no query strings, credentials, provider message or private rows. */
export function acquisitionHealth(result){
  const issues=[]
  const ga4Only=result.providerScope==='ga4-only'
  const check=(source,section,value,{total=false}={})=>{
    if(ga4Only&&source==='gsc'&&value?.status==='skipped')return
    if(value?.status!=='retrieved')issues.push({source,section,reason:value?.reason??'unavailable'})
    else if(total&&value.total==null)issues.push({source,section,reason:'no-reported-total'})
  }
  for(const p of result.periods??[]){check('gsc',p.days+'d',p.gsc,{total:true});check('ga4',p.days+'d',p.ga4,{total:true})}
  if(result.details){
    for(const key of ['gscPages','gscQueries','gscPageQueries','ga4Pages','ga4PageDevices','ga4Events','ga4PlacementEvents','ga4CalculationEvents'])check(key.startsWith('gsc')?'gsc':'ga4',key,result.details[key])
    if(result.details.metadataStatus!=='retrieved')issues.push({source:'ga4',section:'metadata',reason:result.details.metadataReason??'unavailable'})
    if(result.details.reviewedPurchaseRoutes&&result.details.reviewedPurchaseRoutes.status!=='reported-events-reconciled')
      issues.push({source:'ga4',section:'reviewed-purchase-routes',reason:result.details.reviewedPurchaseRoutes.status})
    if(result.details.dailyGa4AdObservation&&result.details.dailyGa4AdObservation.status!=='reported-daily-rows-complete')issues.push({source:'ga4',section:'daily-ad-observation',reason:result.details.dailyGa4AdObservation.status})
    if(result.details.placementDimensions.length!==3)issues.push({source:'ga4',section:'placement-dimensions',reason:'custom-dimensions-not-verified'})
  }
  for(const [i,row] of (result.inspection??[]).entries())check('gsc','inspection-'+(i+1),row)
  if(result.monthly){
    if(result.monthly.status!=='collected')issues.push({source:'monthly',section:'calendar-month',reason:result.monthly.status})
    else for(const source of ['gsc','ga4']){
      if(ga4Only&&source==='gsc'&&result.monthly[source]?.status==='skipped')continue
      check(source,'calendar-month',result.monthly[source],{total:true})
      const c=result.monthly.input?.monthlyCoverage?.[source]
      if(!c||!c.settledThrough||c.settledThrough<c.end)issues.push({source,section:'monthly-coverage',reason:'month-not-settled'})
      else if(c.timezone!=='Asia/Tokyo')issues.push({source,section:'monthly-coverage',reason:'calendar-timezone-mismatch'})
    }
  }
  const reasons=[...new Set(issues.map(i=>i.reason))];const actions=[]
  if(reasons.some(r=>['authorization-not-configured','authorization-expired-or-invalid','authorization-or-permission'].includes(r)))actions.push('owner-check-read-only-authorization')
  if(reasons.includes('rate-limit'))actions.push('stop-until-quota-recovers')
  if(reasons.some(r=>['network-or-invalid-response','provider-unavailable'].includes(r)))actions.push('hold-and-check-provider-later')
  if(reasons.includes('custom-dimensions-not-verified'))actions.push('check-registered-dimensions-not-zero')
  if(issues.length&&!actions.length)actions.push('hold-incomplete-data')
  return {status:issues.length?'hold':'retrieved',issues,actions,notifyOwner:issues.length>0,providerScope:ga4Only?'ga4-only':'gsc-and-ga4',heldSources:ga4Only?['gsc']:[],scope:'retrieval-health-only; not monthly settlement, attribution, or success of scheduled automation'}
}

