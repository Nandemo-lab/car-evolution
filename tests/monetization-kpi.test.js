import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeMonthlyKpi, compareMonthlyKpi } from '../src/monetization-kpi.js'
const base = {site:'carvista.jp',period:'2026-12'}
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
  const result = summarizeMonthlyKpi({...base,ga4ExportComplete:true,a8ExportComplete:true,ga4AffiliateRows:[row],a8Programs:[]})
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
