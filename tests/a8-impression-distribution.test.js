import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diagnoseA8Distribution} from '../src/a8-impression-distribution.js'
const window={start:'2026-12-01',end:'2026-12-17',timezone:'Asia/Tokyo',complete:true}
// Synthetic aggregate fixture; not a current A8 export.
const fixture=()=>({expectedPartners:['gulliver','carnext','insweb'],a8:{window:{...window},programs:[{partner:'gulliver',impressions:1,clicks:0},{partner:'carnext',impressions:14882,clicks:2},{partner:'insweb',impressions:0,clicks:0}]},ga4:{window:{...window},pageViews:1219,placementPageViews:[{partner:'gulliver',pageViews:18,coverage:'historical-page-traffic'},{partner:'carnext',pageViews:308,coverage:'historical-page-traffic'},{partner:'insweb',pageViews:null,coverage:'unknown'}]}})
test('concentration and cross-source ratio are explicitly distinct; historical traffic not exposure',()=>{
  const r=diagnoseA8Distribution(fixture())
  assert.equal(r.dominantPartner,'carnext');assert.equal(r.dominantShare,14882/14883)
  assert.equal(r.a8ReportedCtr,2/14883)
  assert.equal(r.partners[1].a8ReportedImpressionsPerGa4SitePageView,14882/1219)
  assert(r.findings.includes('actual-live-placement-traffic-not-established'))
  assert.equal(r.partners[2].ga4PlacementPageViews,null)
})
test('missing program or unknown timezone withholds cross-source ratio',()=>{
 const x=fixture();x.a8.programs.pop();x.ga4.window.timezone='unknown'
 const r=diagnoseA8Distribution(x);assert.equal(r.allImpressions,null);assert.equal(r.dominantPartner,null);assert.equal(r.partners[1].a8ReportedImpressionsPerGa4SitePageView,null)
})
test('window mismatch keeps A8 shares but withholds cross-source ratio',()=>{
 const x=fixture();x.a8.window.end='2026-12-18'
 const r=diagnoseA8Distribution(x);assert.equal(r.dominantShare,14882/14883);assert.equal(r.aligned,false);assert.equal(r.partners[1].a8ReportedImpressionsPerGa4SitePageView,null)
})
test('duplicates, unavailable rows masquerading as zero, and private fields rejected',()=>{
 const x=fixture();x.a8.programs.push(x.a8.programs[0]);assert.throws(()=>diagnoseA8Distribution(x))
 const y=fixture();y.ga4.placementPageViews[2].pageViews=0;assert.throws(()=>diagnoseA8Distribution(y))
 const z=fixture();z.a8.programs[0].trackingUrl='private';assert.throws(()=>diagnoseA8Distribution(z))
})
test('zero or missing source counts are not divided and inconsistent reported clicks withheld',()=>{
 const x=fixture();x.ga4.pageViews=0;x.ga4.placementPageViews=[];x.a8.programs[0].clicks=2
 const r=diagnoseA8Distribution(x);assert.equal(r.a8ReportedCtr,null);assert.equal(r.partners[1].a8ReportedImpressionsPerGa4SitePageView,null)
})

test('unverified timezone cannot align even if both labels match',()=>{
 for(const zone of ['unknown','Fake/Zone']){
  const x=fixture();x.a8.window.timezone=x.ga4.window.timezone=zone
  const r=diagnoseA8Distribution(x);assert.equal(r.aligned,false);assert.equal(r.partners[1].a8ReportedImpressionsPerGa4SitePageView,null)
 }
})

test('unexpected root fields are rejected',()=>{assert.throws(()=>diagnoseA8Distribution({...fixture(),secret:'private'}))})
