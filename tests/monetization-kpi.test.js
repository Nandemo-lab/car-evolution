import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeMonthlyKpi, compareMonthlyKpi, summarizeAffiliateReleaseComparison } from '../src/monetization-kpi.js'
// Synthetic date coverage for unit fixtures only; never actual data.
function fullCoverage(period) {
  const start=period+'-01'
  const last=new Date(start+'T00:00:00Z')
  last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0)
  const end=last.toISOString().slice(0,10)
  last.setUTCDate(last.getUTCDate()+3)
  const asOfDate=last.toISOString().slice(0,10)
  return Object.fromEntries(['ga4','gsc','a8','adsense','operatingCost'].map(source=>[source,
    {start,end,asOfDate,settledThrough:end,timezone:'Asia/Tokyo',definitionId:source.toLowerCase()+'-test-v1'}]))
}
const base = {site:'carvista.jp',period:'2026-12',expectedA8Partners:['a8_test']}
const row = {partner:'a8_test',event:'click_vehicle_valuation',pagePath:'/cars/noah.html',slot:'car-before-back-home',device:'mobile',clicks:2}
test('unavailable metrics stay null and never become zero earnings', () => {
  const result = summarizeMonthlyKpi(base)
  assert.equal(result.a8ConfirmedYen,null)
  assert.equal(result.netConfirmedYen,null)
  assert.equal(result.ga4ClickEvents,null)
  assert.equal(result.ga4ByDevice,null)
  assert.equal(result.outboundRequests,0)
})
test('GA4 and A8 aggregated counts stay separate and summarize by page slot and device',() => {
  const result = summarizeMonthlyKpi({...base,pageViews:100,gscClicks:50,ga4ExportComplete:true,a8ExportComplete:true,ga4AffiliateRows:[row,{...row,device:'desktop',clicks:1}],
    a8Programs:[{partner:'a8_test',a8Clicks:4,generated:2,confirmed:1,denied:0,pending:1,confirmedYen:3300}],
    adsenseConfirmedYen:0,operatingCostYen:100,monthlyCoverage:fullCoverage(base.period)})
  assert.equal(result.ga4ClickEvents,3)
  assert.equal(result.a8Clicks,4)
  assert.equal(result.a8Confirmed,1)
  assert.equal(result.netConfirmedYen,3200)
  assert.deepEqual(result.ga4ByDevice,{desktop:1,mobile:2})
  assert.deepEqual(result.ga4ByPage,{'/cars/noah.html':3})
  assert.deepEqual(result.ga4BySlot,{'car-before-back-home':3})
  assert.equal(result.partnerAggregates[0].ga4ClickEvents,3)
  assert.equal(result.partnerAggregates[0].a8Clicks,4)
})
test('no raw URL, PII, duplicate aggregate rows, or negative/fractional counts allowed',() => {
  for (const ga4AffiliateRows of [[row,row],[{...row,pagePath:'/cars/noah.html?vin=abc'}],[{...row,email:'x'}],[{...row,clicks:-1}],[{...row,clicks:1.2}]]) {
    assert.throws(()=>summarizeMonthlyKpi({...base,ga4AffiliateRows}))
  }
  assert.throws(()=>summarizeMonthlyKpi({...base,site:'wrong-site.test'}))
})
test('only explicit empty aggregate is zero; absent rows for a partner stay unknown and comparisons propagate unknowns',() => {
  const result = summarizeMonthlyKpi({...base,expectedA8Partners:[],ga4ExportComplete:true,a8ExportComplete:true,ga4AffiliateRows:[row],a8Programs:[]})
  assert.equal(result.a8ConfirmedYen,0)
  const partial=summarizeMonthlyKpi({...base,ga4AffiliateRows:[row],a8Programs:[]})
  assert.equal(partial.ga4ClickEvents,null)
  assert.equal(partial.a8ConfirmedYen,null)
  assert.equal(partial.partnerAggregates[0].ga4ClickEvents,2)
  assert.equal(result.partnerAggregates[0].confirmedYen,null)
  const prior=summarizeMonthlyKpi({...base,period:'2026-11',pageViews:10})
  assert.equal(compareMonthlyKpi(result,prior).pageViews,null)
  assert.throws(()=>compareMonthlyKpi(prior,result))
})

test('release comparisons exclude deployment day and withhold incomplete/unsettled periods',()=>{
  const source=(start,end,asOfDate)=>({start,end,asOfDate,timezone:'Asia/Tokyo',ga4SettledThrough:end,a8SettledThrough:end,gscSettledThrough:end,report:{...base,pageViews:100,gscClicks:10,ga4ExportComplete:true,ga4AffiliateRows:[],a8ExportComplete:true,a8Programs:[{partner:'a8_test',a8Clicks:4,generated:1,confirmed:0,generatedYen:3300,confirmedYen:0}],adsenseConfirmedYen:0,operatingCostYen:0}})
  const before=source('2026-12-10','2026-12-16','2026-12-19')
  const after=source('2026-12-18','2026-12-24','2026-12-27')
  const result=summarizeAffiliateReleaseComparison({before,after})
  assert.equal(result.before.report.a8GeneratedYen,3300)
  assert.equal(result.after.report.a8PeriodGeneratedPerClick,.25)
  assert.equal(result.changes.a8GeneratedYen,0)
  assert.equal(summarizeAffiliateReleaseComparison({before,after:{...after,asOfDate:'2026-12-24'}}).changes.a8Clicks,null)
  const stale=summarizeAffiliateReleaseComparison({before,after:{...after,a8SettledThrough:'2026-12-23'}})
  assert.equal(stale.after.report.a8Clicks,null)
  assert.equal(stale.after.report.a8GeneratedYen,null)
  assert.deepEqual(stale.after.report.partnerAggregates,[])
  assert.equal(stale.changes.netConfirmedYen,null)
  assert.throws(()=>summarizeAffiliateReleaseComparison({before:{...before,end:'2026-12-17'}}))
  assert.throws(()=>summarizeAffiliateReleaseComparison({before:{...before,timezone:'UTC'}}))
})

test('same-source CTR, observed-period earnings and GA4 event frequency stay distinct',()=>{
  const result=summarizeMonthlyKpi({...base,pageViews:100,ga4Users:80,gscClicks:15,gscImpressions:500,gscAveragePosition:9.26,
    ga4ExportComplete:true,ga4AffiliateRows:[row],a8ExportComplete:true,
    a8Programs:[{partner:'a8_test',a8Impressions:200,a8Clicks:4,generated:3,confirmedYen:100}]})
  assert.equal(result.ga4Users,80)
  assert.equal(result.gscCtr,.03)
  assert.equal(result.gscAveragePosition,9.26)
  assert.equal(result.ga4AffiliateEventsPerPageView,.02)
  assert.equal(result.a8Impressions,200)
  assert.equal(result.a8ReportedCtr,.02)
  assert.equal(result.a8PeriodConfirmedYenPerClick,25)
  assert.equal(result.partnerAggregates[0].a8ReportedCtr,.02)
  assert.equal(result.partnerAggregates[0].a8PeriodConfirmedYenPerClick,25)
  assert.deepEqual(result.qualityWarnings,[])
  const partial = summarizeMonthlyKpi({...base,a8Programs:[{partner:'a8_test',a8Impressions:200,a8Clicks:4}]})
  assert.equal(partial.a8Impressions,null)
  assert.equal(partial.a8ReportedCtr,null)
  assert.equal(partial.partnerAggregates[0].a8ReportedCtr,null)
  const incompleteImpressions=summarizeMonthlyKpi({...base,a8ExportComplete:true,a8Programs:[{partner:'a8_test',a8Clicks:4}]})
  assert.equal(incompleteImpressions.a8Impressions,null)
  assert.equal(incompleteImpressions.a8ReportedCtr,null)
})
test('zero exposure or conflicting reported clicks suppresses rate, preserves raw counts',()=>{
  const zero=summarizeMonthlyKpi({...base,pageViews:0,ga4ExportComplete:true,ga4AffiliateRows:[],
    gscClicks:0,gscImpressions:0,a8ExportComplete:true,a8Programs:[{partner:'a8_test',a8Impressions:0,a8Clicks:0}]})
  assert.equal(zero.gscCtr,null)
  assert.equal(zero.a8ReportedCtr,null)
  assert.equal(zero.ga4AffiliateEventsPerPageView,null)
  const invalid=summarizeMonthlyKpi({...base,expectedA8Partners:['a8_test','other'],gscClicks:4,gscImpressions:2,a8ExportComplete:true,
    a8Programs:[{partner:'a8_test',a8Impressions:0,a8Clicks:2},{partner:'other',a8Impressions:10,a8Clicks:2}]})
  assert.equal(invalid.a8Impressions,10)
  assert.equal(invalid.a8Clicks,4)
  assert.equal(invalid.a8ReportedCtr,null)
  assert.equal(invalid.gscCtr,null)
  assert.equal(invalid.partnerAggregates[0].a8ReportedCtr,null)
  assert.deepEqual(invalid.qualityWarnings,['a8-reported-clicks-exceed-impressions','gsc-clicks-exceed-impressions'])
  for (const report of [{ga4Users:-1},{gscImpressions:-1},{gscAveragePosition:0},{a8Programs:[{partner:'a8_test',a8Impressions:1.2}]}]) {
    assert.throws(()=>summarizeMonthlyKpi({...base,...report}))
  }
})
test('rates and source-settled metrics support release-window and monthly deltas safely',()=>{
  const data={...base,pageViews:100,ga4Users:75,gscClicks:15,gscImpressions:500,gscAveragePosition:8.5,ga4ExportComplete:true,
    ga4AffiliateRows:[row],a8ExportComplete:true,a8Programs:[{partner:'a8_test',a8Impressions:200,a8Clicks:4,confirmedYen:100}]}
  const earlier=summarizeMonthlyKpi({...data,period:'2026-11',gscClicks:10,monthlyCoverage:fullCoverage('2026-11')})
  const later=summarizeMonthlyKpi({...data,monthlyCoverage:fullCoverage(data.period)})
  assert(Math.abs(compareMonthlyKpi(later,earlier).gscCtr-.01)<1e-10)
  const before={start:'2026-12-10',end:'2026-12-16',asOfDate:'2026-12-20',timezone:'Asia/Tokyo',
    ga4SettledThrough:'2026-12-16',a8SettledThrough:'2026-12-16',gscSettledThrough:'2026-12-16',report:data}
  const after={start:'2026-12-18',end:'2026-12-24',asOfDate:'2026-12-27',timezone:'Asia/Tokyo',
    ga4SettledThrough:'2026-12-23',a8SettledThrough:'2026-12-23',gscSettledThrough:'2026-12-23',report:data}
  const result=summarizeAffiliateReleaseComparison({before,after})
  for (const key of ['ga4Users','gscImpressions','gscAveragePosition','gscCtr','a8Impressions','a8ReportedCtr','a8PeriodConfirmedYenPerClick','ga4AffiliateEventsPerPageView']) {
    assert.notEqual(result.before.report[key],null,key)
    assert.equal(result.after.report[key],null,key)
    assert.equal(result.changes[key],null,key)
  }
})

test('managed view dwell diagnostics do not mix A8 impressions, pre-instrumentation dates, or incomplete GA4 data',()=>{
  const managedVisibility={start:'2026-12-18',end:'2026-12-24',timezone:'Asia/Tokyo',eventLiveOn:'2026-12-17',settledThrough:'2026-12-25',complete:true,rows:[
    {partner:'a8_gulliver',pagePath:'/test.html',slot:'guide-decision',device:'mobile',views:20,clicks:2},
    {partner:'a8_gulliver',pagePath:'/second.html',slot:'guide-decision',device:'desktop',views:0,clicks:1},
  ]}
  const base={site:'carvista.jp',period:'2026-12',managedVisibility}
  const r=summarizeMonthlyKpi(base)
  assert.equal(r.a8Impressions,null)
  assert.equal(r.managedVisibility.views,20)
  assert.equal(r.managedVisibility.clicks,3)
  assert.equal(r.managedVisibility.clickEventsPerDwellEvent,.15)
  assert.equal(r.managedVisibility.byPage['/second.html'].clickEventsPerDwellEvent,null)
  assert.deepEqual(r.managedVisibility.bySlot['guide-decision'],{views:20,clicks:3,clickEventsPerDwellEvent:.15})
  assert.equal(r.managedVisibility.byDevice.mobile.clickEventsPerDwellEvent,.1)
  assert.match(r.managedVisibility.caveat,/not A8 impression or view-through CTR/)
  for(const patch of [{complete:false},{start:'2026-12-17'},{settledThrough:'2026-12-23'}]) {
    const m=summarizeMonthlyKpi({...base,managedVisibility:{...managedVisibility,...patch}}).managedVisibility
    assert.equal(m.ready,false);assert.equal(m.views,null);assert.equal(m.byDevice,null);assert.equal(m.bySlot,null)
  }
  assert.equal(summarizeMonthlyKpi({...base,managedVisibility:{...managedVisibility,rows:[{...managedVisibility.rows[0],clicks:null}]}}).managedVisibility.clicks,null)
  assert.throws(()=>summarizeMonthlyKpi({...base,managedVisibility:{...managedVisibility,rows:[...managedVisibility.rows,managedVisibility.rows[0]]}}),/Duplicate/)
  assert.throws(()=>summarizeMonthlyKpi({...base,managedVisibility:{...managedVisibility,rows:[{...managedVisibility.rows[0],pagePath:'/test.html?vin=no'}]}}),/Invalid/)
})

test('two-program scope must be verified before claiming total earnings or net profit',()=>{
 const known={...base,expectedA8Partners:['a8_carnext','a8_gulliver'],a8ExportComplete:true,adsenseConfirmedYen:0,operatingCostYen:0,
  a8Programs:[{partner:'a8_carnext',a8Impressions:14080,a8Clicks:2,generated:0,confirmedYen:0}],monthlyCoverage:fullCoverage(base.period)}
 const partial=summarizeMonthlyKpi(known)
 assert.equal(partial.a8ScopeStatus,'program-scope-mismatch')
 assert.deepEqual(partial.missingA8Partners,['a8_gulliver'])
 assert.equal(partial.a8ExportComplete,false)
 assert.equal(partial.a8ConfirmedYen,null)
 assert.equal(partial.netConfirmedYen,null)
 assert.equal(partial.partnerAggregates.find(p=>p.partner==='a8_gulliver').a8Clicks,null)
 assert.equal(partial.partnerAggregates.find(p=>p.partner==='a8_carnext').a8Clicks,2)
 const complete=summarizeMonthlyKpi({...known,a8Programs:[...known.a8Programs,{partner:'a8_gulliver',a8Impressions:0,a8Clicks:0,generated:0,confirmedYen:0}]})
 assert.equal(complete.a8ScopeStatus,'scope-match'); assert.equal(complete.a8ConfirmedYen,0); assert.equal(complete.netConfirmedYen,0)
 const unexpected=summarizeMonthlyKpi({...known,expectedA8Partners:['different_program']})
 assert.deepEqual(unexpected.unexpectedA8Partners,['a8_carnext']);assert.equal(unexpected.netConfirmedYen,null)
 assert.equal(summarizeMonthlyKpi({...known,expectedA8Partners:null}).a8ScopeStatus,'inventory-unverified')
 assert.throws(()=>summarizeMonthlyKpi({...known,expectedA8Partners:['a8_carnext','a8_carnext']}),/Invalid A8 expected/)
})

test('monthly label does not establish comparable data coverage, or measured calendar-month net income',()=>{
  const data={...base,pageViews:1635,gscClicks:190,gscImpressions:6250,a8ExportComplete:true,
    a8Programs:[{partner:'a8_test',a8Impressions:14080,a8Clicks:2,generatedYen:0,confirmedYen:0}],
    adsenseConfirmedYen:0,operatingCostYen:0}
  const prior=summarizeMonthlyKpi({...data,period:'2026-11',monthlyCoverage:fullCoverage('2026-11')})
  const unverified=summarizeMonthlyKpi(data)
  assert.equal(unverified.pageViews,1635)
  assert.equal(unverified.a8Clicks,2)
  assert.equal(unverified.a8ConfirmedYen,0)
  assert.equal(unverified.netConfirmedYen,null)
  assert.equal(unverified.monthlyCoverage.sources.ga4.status,'not-verified')
  assert(Object.values(compareMonthlyKpi(unverified,prior)).every(v=>v===null))
  const coverage=fullCoverage('2026-12')
  const complete=summarizeMonthlyKpi({...data,pageViews:1800,gscClicks:200,monthlyCoverage:coverage})
  assert.equal(complete.monthlyCoverage.sources.ga4.status,'complete')
  assert.equal(compareMonthlyKpi(complete,prior).pageViews,165)
  assert.equal(compareMonthlyKpi(complete,prior).gscClicks,10)
  assert.equal(complete.netConfirmedYen,0)
  for(const [patch,status] of [
    [{start:'2026-12-04'},'window-mismatch'],[{end:'2026-12-16'},'window-mismatch'],
    [{timezone:'UTC'},'window-mismatch'],[{asOfDate:'2026-12-18',settledThrough:'2026-12-16'},'window-not-closed'],
    [{settledThrough:'2026-12-30'},'not-settled'],[{settledThrough:null},'not-settled'],
    [{definitionId:null},'definition-unverified'],[{definitionId:'ga4-v2'},'complete']
  ]) {
    const changed=summarizeMonthlyKpi({...data,monthlyCoverage:{...coverage,ga4:{...coverage.ga4,...patch}}})
    assert.equal(changed.monthlyCoverage.sources.ga4.status,status)
    assert.equal(compareMonthlyKpi(changed,prior).pageViews,null)
    assert.equal(compareMonthlyKpi(changed,prior).gscClicks,0)
  }
  for(const source of ['a8','adsense','operatingCost']) {
    const incomplete=summarizeMonthlyKpi({...data,monthlyCoverage:{...coverage,[source]:{...coverage[source],settledThrough:'2026-12-16'}}})
    assert.equal(incomplete.netConfirmedYen,null)
    assert.equal(compareMonthlyKpi(incomplete,prior).netConfirmedYen,null)
  }
  assert.throws(()=>summarizeMonthlyKpi({...data,monthlyCoverage:{...coverage,ga4:{...coverage.ga4,start:'2026-02-30'}}}),/Invalid monthly source coverage/)
  assert.throws(()=>summarizeMonthlyKpi({...data,monthlyCoverage:{...coverage,ga4:{...coverage.ga4,settledThrough:coverage.ga4.asOfDate}}}),/Invalid monthly source coverage/)
})

test('equal release windows also require verified AdSense and operating-cost settlement before net deltas',()=>{
  const report={...base,a8ExportComplete:true,
    a8Programs:[{partner:'a8_test',a8Clicks:2,confirmedYen:100}],
    adsenseConfirmedYen:0,operatingCostYen:25}
  const before={start:'2026-12-10',end:'2026-12-16',timezone:'Asia/Tokyo',asOfDate:'2026-12-19',a8SettledThrough:'2026-12-16',
    adsenseSettledThrough:'2026-12-16',operatingCostSettledThrough:'2026-12-16',report}
  const after={start:'2026-12-18',end:'2026-12-24',timezone:'Asia/Tokyo',asOfDate:'2026-12-28',a8SettledThrough:'2026-12-24',report:{...report,operatingCostYen:35}}
  const pending=summarizeAffiliateReleaseComparison({before,after})
  assert.equal(pending.before.report.netConfirmedYen,75)
  assert.equal(pending.after.report.operatingCostYen,null)
  assert.equal(pending.after.report.adsenseConfirmedYen,null)
  assert.equal(pending.changes.netConfirmedYen,null)
  const verified={...after,adsenseSettledThrough:'2026-12-24',operatingCostSettledThrough:'2026-12-24'}
  const result=summarizeAffiliateReleaseComparison({before,after:verified})
  assert.equal(result.after.report.netConfirmedYen,65)
  assert.equal(result.changes.netConfirmedYen,-10)
  assert.equal(result.changes.adsenseConfirmedYen,0)
  assert.equal(result.changes.operatingCostYen,10)
  for(const field of ['adsenseSettledThrough','operatingCostSettledThrough']) {
    assert.equal(summarizeAffiliateReleaseComparison({before,after:{...verified,[field]:'2026-12-23'}}).changes.netConfirmedYen,null)
    assert.throws(()=>summarizeAffiliateReleaseComparison({before,after:{...verified,[field]:verified.asOfDate}}),/Invalid source settlement date/)
  }
  assert.throws(()=>summarizeAffiliateReleaseComparison({before,after:{...verified,report:{...report,monthlyCoverage:fullCoverage('2026-12')}}}),/Calendar month coverage/)
})

test('new release comparisons pin actual live day, exclude it, and cross calendar years',()=>{
  const release={liveDay:'2026-12-30',runId:'10000000001',sourceSha:'a'.repeat(40),windowDays:7}
  const defs={ga4:'ga4-events-v1',a8:'a8-occurrence-v1',gsc:'gsc-site-v1',adsense:'adsense-v1',operatingCost:'cost-v1'}
  const make=(start,end,asOfDate,pv)=>({start,end,asOfDate,timezone:'Asia/Tokyo',
    ga4SettledThrough:end,a8SettledThrough:end,gscSettledThrough:end,
    definitionIds:defs,report:{...base,period:end.slice(0,7),pageViews:pv,gscClicks:10,gscImpressions:100,
      a8ExportComplete:true,a8Programs:[{partner:'a8_test',a8Clicks:1,a8Impressions:1000}]}})
  const before=make('2026-12-23','2026-12-29','2027-01-08',100)
  const after=make('2026-12-31','2027-01-06','2027-01-08',120)
  const result=summarizeAffiliateReleaseComparison({release,before,after})
  assert.equal(result.releaseDay,'2026-12-30')
  assert.equal(result.comparisonMode,'release-pinned-matching-definitions')
  assert.equal(result.changes.pageViews,20)
  assert.equal(result.changes.a8ReportedCtr,0)
  assert.equal(result.changes.netConfirmedYen,null)
  assert.equal(result.comparableSources.ga4,true)
  assert.equal(result.outboundRequests,0)
  const mismatched=summarizeAffiliateReleaseComparison({release,before,after:{...after,definitionIds:{...defs,a8:'a8-different-v2'}}})
  assert.equal(mismatched.changes.pageViews,20)
  assert.equal(mismatched.changes.a8ReportedCtr,null)
  assert.equal(mismatched.after.report.a8Clicks,1)
  assert.equal(summarizeAffiliateReleaseComparison({release,before,after:{...after,definitionIds:null}}).changes.pageViews,null)
  assert.throws(()=>summarizeAffiliateReleaseComparison({release,before,after:{...after,start:'2026-12-30'}}),/Unexpected window/)
  assert.throws(()=>summarizeAffiliateReleaseComparison({release,before,after:{...after,report:{...after.report,period:'2026-12'}}}),/scope/)
  for(const patch of [{liveDay:'2026-02-30'},{runId:'0'},{sourceSha:'short'},{windowDays:8}]) {
    assert.throws(()=>summarizeAffiliateReleaseComparison({release:{...release,...patch},before,after}),/Invalid/)
  }
  assert.equal(summarizeAffiliateReleaseComparison({release,before,after:{...after,asOfDate:after.end}}).changes.pageViews,null)
})

test('approved insurance quote GA4 events aggregate by advertiser, page, placement and device without equating A8 impressions',()=>{
  // Synthetic counts only: no actual conversion or revenue is asserted.
  const ins='a8_s00000000352007',path='/car-tax-insurance-maintenance-budget.html'
  const q={partner:ins,event:'click_auto_insurance_quote',pagePath:path,slot:'guide-decision',device:'mobile',clicks:2}
  const input={site:'carvista.jp',period:'2026-12',pageViews:100,ga4ExportComplete:true,ga4AffiliateRows:[q,{...q,device:'desktop',clicks:1}],a8ExportComplete:true,expectedA8Partners:[ins],a8Programs:[{partner:ins,a8Impressions:500,a8Clicks:1,generated:0,confirmed:0,generatedYen:0,confirmedYen:0}],managedVisibility:{start:'2026-12-20',end:'2026-12-24',timezone:'Asia/Tokyo',eventLiveOn:'2026-12-19',settledThrough:'2026-12-25',complete:true,rows:[{partner:ins,pagePath:path,slot:'guide-decision',device:'mobile',views:10,clicks:2},{partner:ins,pagePath:path,slot:'guide-decision',device:'desktop',views:4,clicks:1}]}}
  const r=summarizeMonthlyKpi(input)
  assert.equal(r.ga4ClickEvents,3);assert.equal(r.ga4ByPage[path],3)
  assert.deepEqual(r.ga4ByDevice,{desktop:1,mobile:2});assert.equal(r.ga4BySlot['guide-decision'],3)
  assert.equal(r.partnerAggregates[0].ga4ClickEvents,3)
  assert.equal(r.a8Clicks,1);assert.equal(r.a8Impressions,500);assert.equal(r.a8ReportedCtr,.002)
  assert.equal(r.managedVisibility.byPartner[ins].views,14);assert.equal(r.managedVisibility.byPartner[ins].clicks,3)
  assert.equal(r.a8ConfirmedYen,0);assert.equal(r.netConfirmedYen,null)
  for(const patch of [{partner:'a8_test'},{slot:'car-before-back-home'},{event:'click_used_car_search'}]) assert.throws(()=>summarizeMonthlyKpi({...input,ga4AffiliateRows:[{...q,...patch}]}),/Invalid insurance quote attribution/)
})

test('placement × advertiser × device view/click diagnostics preserve joint scope and unknown values',()=>{
 const ins='a8_s00000000352007', path='/car-tax-insurance-maintenance-budget.html'
 const q={partner:ins,event:'click_auto_insurance_quote',pagePath:path,slot:'guide-decision',device:'mobile',clicks:2}
 const v={partner:ins,pagePath:path,slot:'guide-decision',device:'mobile',views:20,clicks:2,decisionContext:'recent_tool'}
 const managedVisibility={start:'2026-12-20',end:'2026-12-24',timezone:'Asia/Tokyo',eventLiveOn:'2026-12-17',decisionContextLiveOn:'2026-12-18',settledThrough:'2026-12-25',complete:true,rows:[v,{...v,decisionContext:'no_recorded_tool',views:10,clicks:1},{...v,device:'desktop',views:3,clicks:null},{...v,pagePath:'/second-car-household-first-year-overlapping-cost.html',views:0,clicks:1}]}
 const input={site:'carvista.jp',period:'2026-12',ga4ExportComplete:true,ga4AffiliateRows:[q,{...q,device:'desktop',clicks:1}],managedVisibility}
 const r=summarizeMonthlyKpi(input)
 const row=r.managedVisibility.byPartnerPageSlotDevice.find(x=>x.pagePath===path&&x.device==='mobile')
 assert.deepEqual(row,{partner:ins,pagePath:path,slot:'guide-decision',device:'mobile',views:30,clicks:3,clickEventsPerDwellEvent:.1})
 assert.equal(r.managedVisibility.byPartnerPageSlotDevice.find(x=>x.device==='desktop').clicks,null)
 assert.equal(r.managedVisibility.byPartnerPageSlotDevice.find(x=>x.pagePath!==path).clickEventsPerDwellEvent,null)
 assert.equal(r.ga4ByPartnerPageSlotDevice.length,2)
 assert.equal(r.ga4ByPartnerPageSlotDevice.find(x=>x.device==='mobile').clicks,2)
 assert.equal(r.a8Clicks,null)
 const partial=summarizeMonthlyKpi({...input,ga4ExportComplete:false,managedVisibility:{...managedVisibility,complete:false}})
 assert.equal(partial.ga4ByPartnerPageSlotDevice,null)
 assert.equal(partial.managedVisibility.byPartnerPageSlotDevice,null)
})
