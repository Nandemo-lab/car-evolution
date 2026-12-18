import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarWindow,collectCarvistaGoogle,CARVISTA_SITE,AFFILIATE_EVENTS} from '../src/free-google-kpi.js'
const opts={gscEnd:'2026-12-16',ga4End:'2026-12-18',gscToken:'mock-gsc',ga4Token:'mock-ga4'}
const ok=data=>({ok:true,status:200,json:async()=>data})
test('precise rolling dates and invalid calendar dates',()=>{
 assert.deepEqual(calendarWindow('2026-12-16',90),{start:'2026-09-18',end:'2026-12-16',days:90})
 assert.deepEqual(calendarWindow('2026-12-18',7),{start:'2026-12-12',end:'2026-12-18',days:7})
 assert.throws(()=>calendarWindow('2026-02-30',28))
})
test('without auth no calls/no fabricated zero; strict inspection allowlist',async()=>{
 const r=await collectCarvistaGoogle({...opts,gscToken:null,ga4Token:null,fetcher:async()=>{throw Error('unexpected network')}})
 assert(r.periods.every(x=>x.gsc.reason==='authorization-not-configured'&&x.ga4.reason==='authorization-not-configured'))
 await assert.rejects(collectCarvistaGoogle({...opts,inspectPaths:['https://other.example/']}))
})
test('fixed read-only endpoints, dimensions, three periods and quota metadata',async()=>{
 const calls=[]
 const r=await collectCarvistaGoogle({...opts,inspectPaths:['/cars/noah.html'],fetcher:async(url,req)=>{
  const b=req.body?JSON.parse(req.body):null;calls.push({url,method:req.method,b})
  assert.equal(req.redirect,'error')
  if(url.includes('webmasters/v3/')){assert.equal(req.headers.Authorization,'Bearer mock-gsc');assert.equal(b.dataState,'final');return ok({rows:[{keys:b.dimensions.map(()=>'/cars/noah.html'),clicks:1,impressions:10,ctr:0.1,position:8}]})}
  if(url.includes('urlInspection')){assert.equal(b.siteUrl,CARVISTA_SITE);assert.equal(b.inspectionUrl,CARVISTA_SITE+'cars/noah.html');return ok({inspectionResult:{indexStatusResult:{verdict:'PASS'}}})}
  assert.equal(req.headers.Authorization,'Bearer mock-ga4')
  if(url.endsWith('/metadata'))return ok({dimensions:[{apiName:'customEvent:partner'}]})
  return ok({rows:[{dimensionValues:b.dimensions.map(x=>({value:x.name==='eventName'?AFFILIATE_EVENTS[0]:'sample'})),metricValues:b.metrics.map(()=>({value:'1'}))}],rowCount:1,metadata:{timeZone:'Asia/Tokyo'},propertyQuota:{tokensPerDay:{remaining:190000}}})
 }})
 assert.equal(r.periods.length,3);assert.equal(r.periods[1].gsc.total.clicks,1);assert.equal(r.periods[1].ga4.total.screenPageViews,1)
 assert.deepEqual(r.details.placementDimensions,['customEvent:partner'])
 assert.equal(r.details.gscQueries.coverage,'top-rows-not-exhaustive')
 assert.equal(r.inspection[0].verdict,'PASS');assert(calls.length<=13)
 assert(!JSON.stringify(r).includes('mock-gsc'));assert(!JSON.stringify(r).includes('mock-ga4'))
})
test('provider denied or quota exhausted stops its calls without blocking independent provider',async()=>{
 let gs=0,ga=0
 const r=await collectCarvistaGoogle({...opts,fetcher:async(url)=>{if(url.includes('webmasters/v3/')){gs++;return {ok:false,status:403}}ga++;return ok({rows:[],rowCount:0})}})
 assert.equal(gs,1);assert(ga>1);assert(r.periods.every(p=>p.gsc.reason==='authorization-or-permission'))
 assert.equal(r.periods[0].ga4.total,null)
 assert.equal(r.details.ga4PlacementEvents.reason,'custom-dimensions-not-verified')
})
test('empty/malformed response stays unknown and no registered custom dimensions means no joint claim',async()=>{
 const r=await collectCarvistaGoogle({...opts,fetcher:async(url)=>url.includes('webmasters')?ok({rows:[{clicks:'wrong',impressions:10,ctr:0.1,position:4}]}):ok({rows:[]})})
 assert.equal(r.periods[0].gsc.reason,'invalid-response');assert.equal(r.periods[0].ga4.total,null)
 assert.deepEqual(r.details.placementDimensions,[])
})
