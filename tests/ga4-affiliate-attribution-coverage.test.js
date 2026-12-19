import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeGa4AffiliateAttribution,collectCarvistaGoogle,AFFILIATE_EVENTS} from '../src/free-google-kpi.js'
const dims=['customEvent:partner','customEvent:placement','customEvent:placement_slot']
const event='click_vehicle_valuation', view='view_legacy_affiliate'
const row=(keys,n)=>({keys,values:{eventCount:n}})
const report=(rows,extra={})=>({status:'retrieved',rows,rowCount:rows.length,rowsTruncated:false,quality:{thresholded:false,dataLossFromOtherRow:false,samplingMetadataPresent:false},...extra})
const b=report([row([event,'/cars/voxy.html','desktop'],1),row([view,'/cars/voxy.html','mobile'],1)])
const j=report([row([event,'/cars/voxy.html','desktop','(not set)','(not set)','(not set)'],1),row([view,'/cars/voxy.html','mobile','a8_s00000014380003','replacement-decision','car-before-back-home'],1)])
const find=(x,name)=>x.events.find(e=>e.event===name)
test('synthetic event fixture distinguishes an unattributed click from an attributable view and never infers A8 results',()=>{
 const r=summarizeGa4AffiliateAttribution(b,j,dims), a=find(r,event),v=find(r,view)
 assert.equal(a.baseReportedCount,1)
 assert.equal(a.jointReportedCount,1)
 assert.deepEqual(a.unattributableReportedByDimension,{partner:1,placement:1,placement_slot:1})
 assert.equal(a.fullySpecifiedJointReportedCount,0)
 assert.equal(a.reportedRowsReconciled,true)
 assert.equal(a.nextAction,'review-missing-dimensions-without-test-click')
 assert.equal(v.fullySpecifiedJointReportedCount,1)
 assert.equal(v.nextAction,'observe-post-release-no-effect-claim')
 assert.equal(find(r,'click_auto_insurance_quote').baseReportedCount,null)
 assert.equal(r.conversionDetermined,false)
})
test('same event total cannot mask disagreement in source page or device, nor report truncation or privacy threshold',()=>{
 const sameTotal=report([row([event,'/cars/noah.html','mobile','p','x','s'],1)])
 for(const candidate of [sameTotal,{...j,rowsTruncated:true,rowCount:3},{...j,quality:{thresholded:true}},{...j,quality:{dataLossFromOtherRow:true}},{...j,quality:{samplingMetadataPresent:true}}]){
   const a=find(summarizeGa4AffiliateAttribution(b,candidate,dims),event)
   assert.equal(a.reportedRowsReconciled,false)
   assert.equal(a.nextAction,'hold-unreconciled-or-partial-rows')
 }
})
test('unregistered fields, missing report, invalid duplicates and absent rowCount cannot claim complete attribution',()=>{
 const partial=report([row([event,'/cars/voxy.html','desktop','(other)'],1)])
 const p=find(summarizeGa4AffiliateAttribution(b,partial,dims.slice(0,1)),event)
 assert.equal(p.unattributableReportedByDimension.partner,1)
 assert.equal(p.unattributableReportedByDimension.placement,null)
 assert.equal(p.fullySpecifiedJointReportedCount,null)
 assert.equal(p.nextAction,'verify-registered-dimensions')
 for(const x of [{status:'unavailable'},report([...j.rows,...j.rows])]) {
   const r=summarizeGa4AffiliateAttribution(b,x,dims)
   assert.equal(r.status,'base-report-only');assert.equal(find(r,event).jointReportedCount,null)
 }
 assert.equal(find(summarizeGa4AffiliateAttribution(b,{...j,rowCount:null,rowsTruncated:null},dims),event).reportedRowsReconciled,false)
 assert.equal(summarizeGa4AffiliateAttribution(report([...b.rows,...b.rows]),j,dims).events,null)
})
test('collector feeds existing same-window reports without extra request or auth in held GSC mode',async()=>{
 const calls=[]
 const r=await collectCarvistaGoogle({ga4Only:true,ga4End:'2026-12-18',ga4Token:'mock-token',fetcher:async(url,req)=>{
   calls.push(url)
   if(url.endsWith('/metadata'))return {ok:true,json:async()=>({dimensions:dims.map(apiName=>({apiName})).concat({apiName:'customEvent:calculation_scope'})})}
   const x=JSON.parse(req.body),names=x.dimensions.map(d=>d.name)
   const rr=names.includes('customEvent:partner')?j.rows:names.join(',')==='eventName,pagePath,deviceCategory'?b.rows:[]
   return {ok:true,json:async()=>({rows:rr.map(y=>({dimensionValues:y.keys.map(value=>({value})),metricValues:[{value:String(y.values.eventCount)}]})),rowCount:rr.length})}
 }})
 assert(calls.every(url=>url.includes('analyticsdata.googleapis.com')))
 assert.equal(calls.length,9)
 assert.equal(find(r.details.ga4PlacementCoverage,event).unattributableReportedByDimension.partner,1)
 assert.equal(r.details.ga4PlacementCoverage.events.length,AFFILIATE_EVENTS.length)
})
