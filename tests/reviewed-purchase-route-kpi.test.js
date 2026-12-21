import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeReviewedRouteKpi as summary,validateReviewedRouteWindow,reviewedRouteSourceFilter,REVIEWED_ROUTE_REPORT_DEFINITION} from '../src/reviewed-purchase-route-kpi.js'
import {collectCarvistaGoogle} from '../src/free-google-kpi.js'
const release={liveDay:'2026-12-21',runId:'1234',sourceSha:'a'.repeat(40)}
const window={start:'2026-12-22',end:'2026-12-28'}
const source='/cars/vezel.html', destination='/used-car-estimate-repair-warranty-total.html'
const row=(keys,metric,n)=>({keys,values:{[metric]:n}})
const report=rows=>({status:'retrieved',rows,rowCount:rows.length,rowsTruncated:false,quality:{timezone:'Asia/Tokyo',thresholded:false,dataLossFromOtherRow:false,samplingMetadataPresent:false}})
const pages=report([row([source],'screenPageViews',10)])
const base=report([row([source,'desktop'],'eventCount',3)])
const joint=report([row([source,'desktop',destination],'eventCount',3)])
const input={release,window,pages,base,joint,destinationRegistered:true,reportDefinitionId:REVIEWED_ROUTE_REPORT_DEFINITION}
test('reconciles per-source/device and known destination without claiming conversion',()=>{
 const r=summary(input)
 assert.equal(r.status,'reported-events-reconciled');assert.equal(r.routeCount,40);assert.equal(r.sourceCount,25)
 assert.equal(r.routeEventsReported,3);assert.equal(r.verifiedDestinationEventsReported,3)
 const x=r.perSource.find(x=>x.source===source);assert.equal(x.eventsPerPv,0.3);assert.equal(x.destinations[0].byDevice.desktop,3)
 assert.equal(r.perSource.find(x=>x.source!==source).reportedRouteEvents,null)
 assert.equal(r.releaseReferenceAuthenticated,false)
})
test('no observed rows, absent custom dimension, invalid destinations, incomplete report never claim complete',()=>{
 assert.equal(summary({...input,base:report([]),joint:report([])}).status,'hold-unreconciled-or-partial')
 assert.equal(summary({...input,base:report([])}).routeEventsReported,null)
 assert.equal(summary({...input,destinationRegistered:false}).status,'destination-dimension-unverified')
 const unexpected=summary({...input,joint:report([row([source,'desktop','/unreviewed?private=1'],'eventCount',3)])})
 assert.equal(unexpected.unrecognizedDestinationEvents,3);assert.equal(unexpected.reportedRowsReconciled,false)
 assert(!JSON.stringify(unexpected).includes('private=1'))
 assert.equal(summary({...input,pages:{...pages,rowsTruncated:true}}).status,'hold-unreconciled-or-partial')
 assert.equal(summary({...input,base:{...base,rowsTruncated:true}}).perSource.find(x=>x.source===source).eventsPerPv,null)
 assert.equal(summary({...input,base:report([...base.rows,...base.rows])}).status,'unavailable')
 assert.equal(summary({...input,joint:report([row([source,'mobile',destination],'eventCount',3)])}).reportedRowsReconciled,false)
})
test('exclude pre-release days, invalid dates and exact day of release',()=>{
 for(const start of ['2026-12-20','2026-12-21','2026-02-30'])assert.throws(()=>validateReviewedRouteWindow(release,{...window,start}))
 assert.throws(()=>validateReviewedRouteWindow({...release,runId:'bad'},window))
})
test('optional API collector is read-only, route queries scoped, GA4 only holds GSC and checks dimension metadata',async()=>{
 const calls=[]
 const ok=data=>({ok:true,status:200,json:async()=>data})
 const result=await collectCarvistaGoogle({ga4Only:true,ga4Token:'mock',ga4End:window.end,ga4DetailsStart:window.start,reviewedRouteRelease:release,fetcher:async(url,req)=>{
   assert(url.startsWith('https://analyticsdata.googleapis.com/'));assert.equal(req.redirect,'error')
   if(url.endsWith('/metadata'))return ok({dimensions:[{apiName:'customEvent:destination'}]})
   const b=JSON.parse(req.body);calls.push(b)
   const dims=b.dimensions.map(d=>d.name)
   const d=dims.map(name=>({value:name==='pagePath'?source:name==='deviceCategory'?'desktop':name==='customEvent:destination'?destination:'sample'}))
   return ok({rows:[{dimensionValues:d,metricValues:b.metrics.map(()=>({value:'3'}))}],rowCount:1,metadata:{timeZone:'Asia/Tokyo',subjectToThresholding:false,dataLossFromOtherRow:false}})
 }})
 const routeQueries=calls.filter(b=>b.dimensionFilter?.andGroup)
 assert.equal(routeQueries.length,3)
 const pathFilter=routeQueries[0].dimensionFilter.andGroup.expressions
 assert.deepEqual(pathFilter[0].filter,{fieldName:'hostName',inListFilter:{values:['carvista.jp'],caseSensitive:true}})
 assert.equal(pathFilter[1].filter.inListFilter.values.length,25)
 for(const query of routeQueries.slice(1))assert.deepEqual(query.dimensionFilter.andGroup.expressions[0].andGroup.expressions,pathFilter)
 assert.equal(routeQueries[2].dimensions[2].name,'customEvent:destination')
 assert.equal(result.details.reviewedPurchaseRoutes.status,'reported-events-reconciled')
 assert.equal(result.details.reviewedPurchaseRoutes.reportDefinitionId,REVIEWED_ROUTE_REPORT_DEFINITION)
 assert(result.periods.every(p=>p.gsc.status==='skipped'))
 assert.equal(result.details.ga4Events.status,'retrieved')
})
test('legacy aggregate report with no canonical hostname definition cannot establish route rates',()=>{
 const r=summary({...input,reportDefinitionId:null})
 assert.equal(r.status,'hold-noncanonical-report-definition');assert.equal(r.reportedRowsReconciled,false)
 assert.equal(r.routeEventsReported,3);assert.equal(r.perSource.find(x=>x.source===source).eventsPerPv,null)
})
test('pre-release invalid options reject before any API request and unregistered destination skips joint query',async()=>{
 let calls=0
 await assert.rejects(collectCarvistaGoogle({ga4Only:true,ga4Token:'mock',ga4End:window.end,ga4DetailsStart:release.liveDay,reviewedRouteRelease:release,fetcher:async()=>{calls++}}))
 assert.equal(calls,0)
 const r=await collectCarvistaGoogle({ga4Only:true,ga4Token:'mock',ga4End:window.end,ga4DetailsStart:window.start,reviewedRouteRelease:release,fetcher:async(url,req)=>{
  if(url.endsWith('/metadata'))return {ok:true,json:async()=>({dimensions:[]})}
  const b=JSON.parse(req.body);assert(!b.dimensions.some(d=>d.name==='customEvent:destination'))
  return {ok:true,json:async()=>({rows:[],rowCount:0,metadata:{timeZone:'Asia/Tokyo',subjectToThresholding:false,dataLossFromOtherRow:false}})}
 }})
 assert.equal(r.details.reviewedPurchaseRoutes.status,'destination-dimension-unverified')
})


test('TANTO extension uses a separate explicit release cohort and cannot contaminate fixed 40-pair report',()=>{
 const from='/tanto-la600s-zenki-kouki.html',to='/inspection-before-replacement-repair-or-sell.html'
 const input2={...input,pages:report([row([from],'screenPageViews',10)]),base:report([row([from,'mobile'],'eventCount',3)]),joint:report([row([from,'mobile',to],'eventCount',3)])}
 const fixed=summary(input2)
 assert.equal(fixed.routeScopeId,'fixed-40');assert.equal(fixed.routeCount,40)
 assert.equal(fixed.unrecognizedDestinationEvents,3);assert.equal(fixed.reportedRowsReconciled,false)
 const next=summary({...input2,release:{...release,scopeId:'tanto-kicks-43'}})
 assert.equal(next.routeScopeId,'tanto-kicks-43');assert.equal(next.routeCount,43)
 assert.equal(next.verifiedDestinationEventsReported,3);assert.equal(next.reportedRowsReconciled,true)
 assert.throws(()=>summary({...input2,release:{...release,scopeId:'unknown'}}))
})
test('PRIUS ownership route requires its own 44-pair scope and keeps canonical-host source filters',()=>{
 const from='/prius-30-vs-50.html',to='/car-loan-three-five-ten-year-ownership.html'
 const fixture={...input,pages:report([row([from],'screenPageViews',16)]),base:report([row([from,'mobile'],'eventCount',2)]),joint:report([row([from,'mobile',to],'eventCount',2)])}
 for(const scopeId of ['fixed-40','tanto-kicks-43']){
  const r=summary({...fixture,release:{...release,scopeId}})
  assert.equal(r.sourceCount,25);assert.equal(r.reportedRowsReconciled,false);assert.equal(r.unrecognizedSourceDeviceEvents,2)
  assert(!reviewedRouteSourceFilter(scopeId).andGroup.expressions[1].filter.inListFilter.values.includes(from))
 }
 const scopeId='prius-ownership-44',r=summary({...fixture,release:{...release,scopeId}})
 assert.equal(r.sourceCount,26);assert.equal(r.routeCount,44);assert.equal(r.reportedRowsReconciled,true);assert.equal(r.verifiedDestinationEventsReported,2)
 const filters=reviewedRouteSourceFilter(scopeId).andGroup.expressions
 assert.deepEqual(filters[0].filter.inListFilter.values,['carvista.jp']);assert.equal(filters[1].filter.inListFilter.values.length,26);assert(filters[1].filter.inListFilter.values.includes(from))
})
test('collector uses new release scope for all three route queries without increasing calls',async()=>{
 const from='/prius-30-vs-50.html',to='/car-loan-three-five-ten-year-ownership.html',calls=[]
 const ok=data=>({ok:true,status:200,json:async()=>data})
 const result=await collectCarvistaGoogle({ga4Only:true,ga4Token:'mock',ga4End:window.end,ga4DetailsStart:window.start,reviewedRouteRelease:{...release,scopeId:'prius-ownership-44'},fetcher:async(url,req)=>{
  assert(url.startsWith('https://analyticsdata.googleapis.com/'));assert.equal(req.redirect,'error')
  if(url.endsWith('/metadata'))return ok({dimensions:[{apiName:'customEvent:destination'}]})
  const b=JSON.parse(req.body);calls.push(b)
  return ok({rows:[{dimensionValues:b.dimensions.map(({name})=>({value:name==='pagePath'?from:name==='deviceCategory'?'mobile':name==='customEvent:destination'?to:'sample'})),metricValues:b.metrics.map(()=>({value:'2'}))}],rowCount:1,metadata:{timeZone:'Asia/Tokyo',subjectToThresholding:false,dataLossFromOtherRow:false}})
 }})
 const queries=calls.filter(b=>b.dimensionFilter?.andGroup)
 assert.equal(queries.length,3)
 const filters=reviewedRouteSourceFilter('prius-ownership-44').andGroup.expressions
 assert.deepEqual(queries[0].dimensionFilter.andGroup.expressions,filters)
 for(const query of queries.slice(1))assert.deepEqual(query.dimensionFilter.andGroup.expressions[0].andGroup.expressions,filters)
 assert.equal(result.details.reviewedPurchaseRoutes.routeCount,44)
 assert.equal(result.details.reviewedPurchaseRoutes.reportedRowsReconciled,true)
 assert.equal(result.details.reviewedPurchaseRoutes.verifiedDestinationEventsReported,2)
})
test('N-BOX inspection-entry pair from new candidate cannot silently enter the existing 44-route cohort',()=>{
 const from='/n-box-jf1-zenki-kouki.html',to='/car-loan-three-five-ten-year-ownership.html'
 const fixture={...input,pages:report([row([from],'screenPageViews',59)]),base:report([row([from,'mobile'],'eventCount',2)]),joint:report([row([from,'mobile',to],'eventCount',2)])}
 const old=summary({...fixture,release:{...release,scopeId:'prius-ownership-44'}})
 assert.equal(old.routeCount,44);assert.equal(old.unrecognizedDestinationEvents,2);assert.equal(old.reportedRowsReconciled,false)
 const next=summary({...fixture,release:{...release,scopeId:'inspection-entry-45'}})
 assert.equal(next.routeCount,45);assert.equal(next.sourceCount,26);assert.equal(next.verifiedDestinationEventsReported,2);assert.equal(next.reportedRowsReconciled,true)
})

test('reconciled internal clicks split into exact reference inventory partners and editorial-only candidate',()=>{
 const from='/choose-two-vehicles.html',toOutside='/car-loan-three-five-ten-year-ownership.html'
 const r=summary({...input,release:{...release,scopeId:'inspection-entry-45'},pages:report([row([from],'screenPageViews',20)]),base:report([row([from,'mobile'],'eventCount',12)]),joint:report([
  row([from,'mobile','/used-car-estimate-repair-warranty-total.html'],'eventCount',4),
  row([from,'mobile','/inspection-before-replacement-repair-or-sell.html'],'eventCount',2),
  row([from,'mobile','/car-tax-insurance-maintenance-budget.html'],'eventCount',3),
  row([from,'mobile',toOutside],'eventCount',3)
 ])})
 const d=r.destinationBreakdown
 assert.equal(d.status,'reported-internal-events-reconciled');assert.equal(d.referenceAdScopeId,'carvista-1018-64-20261220');assert.equal(d.referenceInventoryAuthenticated,false)
 assert.deepEqual(d.inReferenceInventory,{reviewedRoutes:42,reportedInternalClicks:9})
 assert.deepEqual(d.outsideReferenceInventory,{reviewedRoutes:3,reportedInternalClicks:3})
 assert.deepEqual(d.byReferencePartner.map(x=>[x.partner,x.reviewedRoutes,x.reportedInternalClicks]),[
  ['a8_s00000014380003',4,2],['a8_s00000001263004',29,4],['a8_s00000000352007',9,3]
 ])
 assert.equal(r.perSource.find(x=>x.source===from).destinations.find(x=>x.destination===toOutside).referencePartner,null)
 assert.match(d.note,/Not arrivals, ad impressions, ad clicks, or conversions/)
})
test('reference route counts are fixed by cohort; absent partner rows stay null',()=>{
 const o=summary(input).destinationBreakdown
 assert.deepEqual(o.inReferenceInventory,{reviewedRoutes:39,reportedInternalClicks:3})
 assert.deepEqual(o.outsideReferenceInventory,{reviewedRoutes:1,reportedInternalClicks:null})
 assert.deepEqual(o.byReferencePartner.map(x=>x.reportedInternalClicks),[null,3,null])
 assert.deepEqual(['fixed-40','tanto-kicks-43','prius-ownership-44','inspection-entry-45'].map(scopeId=>{const d=summary({...input,release:{...release,scopeId}}).destinationBreakdown;return[d.inReferenceInventory.reviewedRoutes,d.outsideReferenceInventory.reviewedRoutes]}),[[39,1],[42,1],[42,2],[42,3]])
})
test('incomplete, noncanonical, unknown or unreconciled rows suppress all class click totals',()=>{
 for(const candidate of [
  {...input,pages:{...pages,rowsTruncated:true}},
  {...input,reportDefinitionId:null},
  {...input,destinationRegistered:false},
  {...input,base:report([]),joint:report([])},
  {...input,joint:report([row([source,'desktop',destination],'eventCount',4)])},
  {...input,joint:report([row([source,'desktop','/unknown?private=1'],'eventCount',3)])}
 ]){
  const d=summary(candidate).destinationBreakdown
  assert.equal(d.status,'hold-unreconciled-or-partial')
  assert.equal(d.inReferenceInventory.reportedInternalClicks,null);assert.equal(d.outsideReferenceInventory.reportedInternalClicks,null)
  assert(d.byReferencePartner.every(x=>x.reportedInternalClicks===null))
 }
})

test('VOXY ROOX existing links cannot count retroactively; new 48 cohort separates partner reference totals',()=>{
 const from='/roox-b4-vs-bb.html',to='/car-tax-insurance-maintenance-budget.html'
 const fixture={...input,pages:report([row([from],'screenPageViews',14)]),base:report([row([from,'mobile'],'eventCount',2)]),joint:report([row([from,'mobile',to],'eventCount',2)])}
 for(const scopeId of ['fixed-40','tanto-kicks-43','prius-ownership-44','inspection-entry-45']){
  const r=summary({...fixture,release:{...release,scopeId}});assert.equal(r.reportedRowsReconciled,false);assert.equal(r.destinationBreakdown.inReferenceInventory.reportedInternalClicks,null);assert(!reviewedRouteSourceFilter(scopeId).andGroup.expressions[1].filter.inListFilter.values.includes(from))
 }
 const scopeId='voxy-roox-entry-48',r=summary({...fixture,release:{...release,scopeId}})
 assert.equal(r.sourceCount,28);assert.equal(r.routeCount,48);assert.equal(r.reportedRowsReconciled,true)
 assert.deepEqual(r.destinationBreakdown.inReferenceInventory,{reviewedRoutes:45,reportedInternalClicks:2});assert.equal(r.destinationBreakdown.outsideReferenceInventory.reviewedRoutes,3)
 assert.equal(r.destinationBreakdown.byReferencePartner.find(x=>x.partner==='a8_s00000000352007').reportedInternalClicks,2)
 assert(reviewedRouteSourceFilter(scopeId).andGroup.expressions[1].filter.inListFilter.values.includes(from))
})

test('known production and fixed source cannot be substituted for future measurement scopes',()=>{
 const prod='c8c691e7fc47df0e4b6baa8b8884818553fa29d0'
 const fixed='7f541b8054e04752da6924e9f15b6b2e7e9e6797'
 const independent='ac26d028925c4f96926db50c59da5def3f9ffb62'
 const scopes=['fixed-40','tanto-kicks-43','prius-ownership-44','inspection-entry-45','voxy-roox-entry-48']
 for(const scopeId of scopes){
  assert.throws(()=>validateReviewedRouteWindow({...release,sourceSha:prod,scopeId},window),/cohort conflicts/)
  if(scopeId!=='fixed-40')assert.throws(()=>validateReviewedRouteWindow({...release,sourceSha:fixed,scopeId},window),/cohort conflicts/)
  if(scopeId!=='voxy-roox-entry-48')assert.throws(()=>validateReviewedRouteWindow({...release,sourceSha:independent,scopeId},window),/cohort conflicts/)
 }
 assert.equal(summary({...input,release:{...release,sourceSha:fixed}}).releaseReferenceAuthenticated,false)
 assert.equal(summary({...input,release:{...release,sourceSha:independent,scopeId:'voxy-roox-entry-48'}}).releaseReferenceAuthenticated,false)
 for(const runId of ['0','0000','01234'])assert.throws(()=>validateReviewedRouteWindow({...release,runId},window))
})
test('known incompatible source scope refuses all report requests before network access',async()=>{
 let requests=0
 await assert.rejects(collectCarvistaGoogle({ga4Only:true,ga4Token:'mock',ga4End:window.end,ga4DetailsStart:window.start,reviewedRouteRelease:{...release,sourceSha:'7f541b8054e04752da6924e9f15b6b2e7e9e6797',scopeId:'voxy-roox-entry-48'},fetcher:async()=>{requests++;throw Error('not permitted')}}),/cohort conflicts/)
 assert.equal(requests,0)
})
test('overflow in complete-looking totals fails closed instead of marking reconciled',()=>{
 const big=Number.MAX_SAFE_INTEGER
 const b=report([row([source,'desktop'],'eventCount',big),row([source,'mobile'],'eventCount',1)])
 const j=report([row([source,'desktop',destination],'eventCount',big),row([source,'mobile',destination],'eventCount',1)])
 const r=summary({...input,base:b,joint:j})
 assert.equal(r.sourceEventRowsComplete,false);assert.equal(r.destinationRowsComplete,false)
 assert.equal(r.reportedRowsReconciled,false);assert.equal(r.destinationBreakdown.status,'hold-unreconciled-or-partial')
 assert.equal(r.destinationBreakdown.inReferenceInventory.reportedInternalClicks,null);assert.equal(r.routeEventsReported,null)
 const q=summary({...input,pages:report([row([source],'screenPageViews',big),row(['/cars/n-box.html'],'screenPageViews',1)])})
 assert.equal(q.pageRowsComplete,false);assert.equal(q.sourcePvReported,null);assert.equal(q.perSource.find(x=>x.source===source).eventsPerPv,null)
})

test('52-route cohort separates ROOMY/NOAH purchase and insurance clicks without retroactive attribution',()=>{
 const from='/cars/roomy.html',to='/car-tax-insurance-maintenance-budget.html'
 const fixture={...input,pages:report([row([from],'screenPageViews',11)]),base:report([row([from,'mobile'],'eventCount',2)]),joint:report([row([from,'mobile',to],'eventCount',2)])}
 for(const scopeId of ['fixed-40','tanto-kicks-43','prius-ownership-44','inspection-entry-45','voxy-roox-entry-48']){
  const r=summary({...fixture,release:{...release,scopeId}})
  assert.equal(r.reportedRowsReconciled,false);assert.equal(r.destinationBreakdown.inReferenceInventory.reportedInternalClicks,null)
  assert(!reviewedRouteSourceFilter(scopeId).andGroup.expressions[1].filter.inListFilter.values.includes(from))
 }
 const scopeId='roomy-noah-entry-52',r=summary({...fixture,release:{...release,scopeId}})
 assert.equal(r.sourceCount,30);assert.equal(r.routeCount,52);assert.equal(r.reportedRowsReconciled,true)
 assert.deepEqual(r.destinationBreakdown.inReferenceInventory,{reviewedRoutes:49,reportedInternalClicks:2})
 assert.equal(r.destinationBreakdown.outsideReferenceInventory.reviewedRoutes,3)
 assert.equal(r.destinationBreakdown.byReferencePartner.find(x=>x.partner==='a8_s00000000352007').reportedInternalClicks,2)
 assert(reviewedRouteSourceFilter(scopeId).andGroup.expressions[1].filter.inListFilter.values.includes(from))
 for(const sourceSha of ['ac26d028925c4f96926db50c59da5def3f9ffb62','5c80a1a74cfdd4c80114b3eee46794fff6c6e98b'])assert.throws(()=>validateReviewedRouteWindow({...release,sourceSha,scopeId},window),/cohort conflicts/)
})
