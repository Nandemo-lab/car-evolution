import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeMonthlyKpi, compareMonthlyKpi, summarizeAffiliateReleaseComparison } from '../src/monetization-kpi.js'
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
    adsenseConfirmedYen:0,operatingCostYen:100})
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
  const earlier=summarizeMonthlyKpi({...data,period:'2026-11',gscClicks:10})
  const later=summarizeMonthlyKpi(data)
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
  a8Programs:[{partner:'a8_carnext',a8Impressions:14080,a8Clicks:2,generated:0,confirmedYen:0}]}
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
