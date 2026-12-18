import test from 'node:test'
import assert from 'node:assert/strict'
import { triageAffiliatePlacements } from '../src/affiliate-placement-triage.js'
const p={partner:'a8_test',pagePath:'/cars/noah.html',slot:'car-before-back-home'}
const q={partner:'a8_other',pagePath:'/cars/noah.html',slot:'guide-decision'}
const r={partner:'a8_other',pagePath:'/cars/voxy.html',slot:'guide-decision'}
const start='2026-12-20',end='2026-12-26'
const source=rows=>({start,end,timezone:'Asia/Tokyo',asOfDate:'2026-12-29',settledThrough:end,complete:true,definitionId:'test-only',rows})
const report=(traffic,visibility,patch={})=>({site:'carvista.jp',start,end,
  release:{sourceSha:'a'.repeat(40),runId:'123',liveDay:'2026-12-19',stableThrough:end,placements:[p,q,r]},
  traffic:source(traffic),visibility:source(visibility),...patch})
const views=(pagePath,device,pageViews)=>({pagePath,device,pageViews})
const event=(placement,device,dwellEvents,clickEvents)=>({...placement,device,dwellEvents,clickEvents})
const pick=(result,placement,device='mobile')=>result.rows.find(x=>x.partner===placement.partner&&x.pagePath===placement.pagePath&&x.slot===placement.slot&&x.device===device)
test('join device and full placement identity; do not cross attribute or sum duplicate page PV',()=>{
  const result=triageAffiliatePlacements(report([views(p.pagePath,'mobile',100),views(p.pagePath,'desktop',8)],[
    event(p,'mobile',60,3),event(q,'mobile',20,0),event(p,'desktop',0,0)]))
  assert.equal(result.placementCount,3)
  assert.equal(result.rows.length,12)
  assert.equal(pick(result,p).clickEventsPerDwellEvent,.05)
  assert.equal(pick(result,q).clickEvents,0)
  assert.equal(pick(result,q).pageViews,100)
  assert.equal(pick(result,p,'desktop').review,'small-page-traffic-sample')
  assert.equal(pick(result,r).review,'page-traffic-unverified')
  assert.equal(result.outboundRequests,0)
})
test('explicit zero differs from missing; no data is never synthesized as zero',()=>{
  const result=triageAffiliatePlacements(report([views(p.pagePath,'mobile',0),views(p.pagePath,'desktop',40)],[
    event(p,'mobile',0,0),event(q,'mobile',0,2),event(p,'desktop',null,0)]))
  assert.equal(pick(result,p).review,'zero-observed-page-views')
  assert.equal(pick(result,p).clickEventsPerPageView,null)
  assert.equal(pick(result,q).review,'reconcile-event-and-page-scope')
  assert.equal(pick(result,p,'desktop').review,'measurement-unverified')
  assert.equal(pick(result,q,'desktop').clickEvents,null)
})
test('triage differentiates page traffic, attention and intent hypotheses without claiming causation',()=>{
  const result=triageAffiliatePlacements(report([views(p.pagePath,'mobile',100),views(p.pagePath,'desktop',100),views(r.pagePath,'mobile',50)],[
    event(p,'mobile',0,0),event(q,'mobile',10,0),event(p,'desktop',50,0),event(q,'desktop',0,1),event(r,'mobile',120,130)]))
  assert.equal(pick(result,p).review,'review-placement-or-measurement')
  assert.equal(pick(result,q).review,'small-dwell-sample-review-placement')
  assert.equal(pick(result,p,'desktop').review,'review-intent-copy-and-placement')
  assert.equal(pick(result,q,'desktop').review,'click-before-dwell-possible')
  assert.equal(pick(result,q,'desktop').clickEventsPerDwellEvent,null)
  assert.equal(pick(result,r).clickEventsPerPageView,2.6)
})
test('incomplete/mismatched/unsettled exports withhold both counts and ratios for that source',()=>{
  const x=report([views(p.pagePath,'mobile',100)],[event(p,'mobile',30,1)])
  for(const patch of [{complete:false},{timezone:'UTC'},{start:'2026-12-21'},{settledThrough:'2026-12-25'}]) {
    const result=triageAffiliatePlacements({...x,visibility:{...x.visibility,...patch}})
    assert.notEqual(result.sourceStatus.visibility,'ready')
    assert.equal(pick(result,p).dwellEvents,null)
    assert.equal(pick(result,p).clickEventsPerPageView,null)
  }
  assert.equal(pick(triageAffiliatePlacements({...x,traffic:null}),p).pageViews,null)
})
test('reject invalid release, non-CarVista scope, outsiders, duplicate rows, raw paths and hidden fields',()=>{
  const x=report([],[])
  for(const candidate of [
    {...x,site:'other.example'},
    {...x,release:{...x.release,liveDay:start}},
    {...x,release:{...x.release,stableThrough:'2026-12-25'}},
    {...x,release:{...x.release,placements:[p,p]}},
    {...x,traffic:source([views('/outside.html','mobile',5)])},
    {...x,traffic:source([views(p.pagePath,'mobile',1),views(p.pagePath,'mobile',2)])},
    {...x,visibility:source([event({...p,partner:'other'},'mobile',1,1)])},
    {...x,visibility:source([event(p,'mobile',-1,1)])},
    {...x,visibility:source([{...event(p,'mobile',1,1),userId:'private'}])},
    {...x,traffic:source([views(p.pagePath+'?email=x','mobile',1)])},
    {...x,visibility:source([event(p,'mobile',1,1),event(p,'mobile',1,1)])},
  ]) assert.throws(()=>triageAffiliatePlacements(candidate))
})

test('coverage deduplicates page-device PV and keeps missing rows distinct from observed zero',()=>{
  const result=triageAffiliatePlacements(report([views(p.pagePath,'mobile',100),views(r.pagePath,'mobile',50)],[
    event(p,'mobile',60,3),event(q,'mobile',20,0),event(r,'mobile',0,0)],{
    siteTraffic:source([{device:'mobile',pageViews:200}])
  }))
  const {coverage:c}=result
  assert.deepEqual(c.all.uniquePageDeviceViews,{expected:8,observed:2,observedSubtotal:150,total:null})
  assert.equal(c.all.clickEvents.total,null)
  assert.equal(c.all.clickEvents.observedSubtotal,3)
  assert.equal(c.byDevice.mobile.uniquePageDeviceViews.total,150)
  assert.equal(c.byDevice.mobile.placementPageViewShare,.75)
  assert.equal(c.byDevice.desktop.placementPageViewShare,null)
  assert.equal(c.placementPageViewShare,null)
  assert.equal(c.byPartner.a8_other.uniquePageDeviceViews.observedSubtotal,150)
})
test('complete device coverage permits site share, missing definitions and contradictory scopes do not',()=>{
  const deviceSet=['mobile','desktop','tablet','unknown']
  const pv=deviceSet.flatMap(device=>[views(p.pagePath,device,device==='mobile'?10:0),views(r.pagePath,device,device==='mobile'?20:0)])
  const siteTraffic=source(deviceSet.map(device=>({device,pageViews:device==='mobile'?100:0})))
  const data=report(pv,[],{siteTraffic})
  assert.equal(triageAffiliatePlacements(data).coverage.placementPageViewShare,.3)
  assert.equal(triageAffiliatePlacements({...data,siteTraffic:{...siteTraffic,definitionId:'different'}}).coverage.placementPageViewShare,null)
  const invalid=source(deviceSet.map(device=>({device,pageViews:device==='mobile'?25:0})))
  const result=triageAffiliatePlacements({...data,siteTraffic:invalid})
  assert.equal(result.coverage.scopeMismatch,true)
  assert.equal(result.coverage.placementPageViewShare,null)
  assert.equal(result.coverage.byDevice.mobile.placementPageViewShare,null)
  assert.throws(()=>triageAffiliatePlacements({...data,siteTraffic:source([{device:'mobile',pageViews:3},{device:'mobile',pageViews:4}])}))
})
