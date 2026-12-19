import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarWindow,monthWindow,monthlyGoogleInput,collectCarvistaGoogle,CARVISTA_SITE,AFFILIATE_EVENTS} from '../src/free-google-kpi.js'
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
 assert.equal(r.details.gscPageQueries.coverage,'top-rows-not-exhaustive')
 const joint=calls.find(c=>c.b?.dimensions?.join(',')==='page,query');assert.equal(joint.b.rowLimit,1000)
 assert.equal(r.details.gscPageQueries.rows[0].keys.length,2)
 assert.equal(r.inspection[0].verdict,'PASS');assert(calls.length<=15)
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

test('calendar-month export is separate from rolling periods, and an open month is not fetched',async()=>{
 const calls=[]
 const fetcher=async(url,req)=>{
   const b=JSON.parse(req.body);calls.push(b)
   if(url.includes('webmasters/v3/'))return ok({rows:[{keys:[],clicks:4,impressions:20,ctr:0.2,position:8}]})
   return ok({rows:[{metricValues:[{value:'15'},{value:'10'},{value:'23'}]}],metadata:{timeZone:'Asia/Tokyo'}})
 }
 assert.deepEqual(monthWindow('2028-02'),{start:'2028-02-01',end:'2028-02-29'})
 const a=await collectCarvistaGoogle({...opts,includeDetails:false,month:'2026-12',asOfDate:'2026-12-19',fetcher})
 assert.equal(a.monthly.status,'window-not-closed');assert.equal(calls.length,6)
 const b=await collectCarvistaGoogle({...opts,includeDetails:false,month:'2026-11',asOfDate:'2026-12-19',ga4SettledThrough:'2026-12-17',fetcher})
 assert.equal(calls.length,14);assert.deepEqual(b.monthly.window,{start:'2026-11-01',end:'2026-11-30'})
 assert.equal(b.monthly.input.pageViews,15);assert.equal(b.monthly.input.gscClicks,4)
 assert.equal(b.monthly.input.monthlyCoverage.gsc.timezone,'America/Los_Angeles')
 assert.equal(b.monthly.input.monthlyCoverage.ga4.timezone,'Asia/Tokyo')
 assert.equal(b.monthly.input.operatingCostYen,null);assert.equal(b.monthly.input.adsenseConfirmedYen,null);assert.equal(b.monthly.input.a8Programs,null)
})
test('provisional or thresholded monthly Google coverage stays unknown instead of zero',()=>{
 const gsc={status:'unavailable',reason:'authorization-not-configured'}
 const ga4={status:'retrieved',coverage:'reported-total',total:{screenPageViews:25,activeUsers:10},quality:{timezone:'Asia/Tokyo',thresholded:true}}
 const v=monthlyGoogleInput({month:'2026-11',asOfDate:'2026-12-19',gscSettledThrough:'2026-12-16',gsc,ga4})
 assert.equal(v.pageViews,null);assert.equal(v.gscClicks,null)
 assert.equal(v.monthlyCoverage.ga4,null);assert.equal(v.monthlyCoverage.gsc,null)
 assert.throws(()=>monthlyGoogleInput({month:'2026-12',asOfDate:'2026-12-19',gscSettledThrough:'2026-12-16',gsc,ga4}))
})


test('401 stops the affected provider; independent source continues and health requests owner authorization',async()=>{
 let gsc=0,ga4=0
 const r=await collectCarvistaGoogle({...opts,probeOnly:true,fetcher:async(url,req)=>{
  if(url.includes('webmasters')){gsc++;return {ok:false,status:401}}
  ga4++;return ok({rows:[{metricValues:[{value:'2'},{value:'1'},{value:'3'}]}],metadata:{timeZone:'Asia/Tokyo'}})
 }})
 assert.equal(gsc,1);assert.equal(ga4,1);assert.equal(r.periods.length,1)
 assert.equal(r.periods[0].gsc.reason,'authorization-expired-or-invalid')
 assert.equal(r.health.status,'hold');assert(r.health.actions.includes('owner-check-read-only-authorization'))
 assert.equal(r.health.notifyOwner,true)
})
test('probe mode is bounded to one read per source, with no inspection, no hidden month',async()=>{
 let calls=0
 const r=await collectCarvistaGoogle({...opts,probeOnly:true,fetcher:async(url,req)=>{
  calls++
  return url.includes('webmasters')?ok({rows:[{keys:[],clicks:2,impressions:30,ctr:2/30,position:9}]}):ok({rows:[{metricValues:[{value:'18'},{value:'7'},{value:'25'}]}],metadata:{timeZone:'Asia/Tokyo'}})
 }})
 assert.equal(calls,2);assert.equal(r.details,null);assert.equal(r.monthly,null);assert.equal(r.health.status,'retrieved')
 await assert.rejects(collectCarvistaGoogle({...opts,probeOnly:true,inspectPaths:['/cars/noah.html']}))
})
test('registered ads and calculator dimensions are queried only by metadata and preserve incomplete rows',async()=>{
 const calls=[]
 const r=await collectCarvistaGoogle({...opts,fetcher:async(url,req)=>{
  if(url.endsWith('/metadata'))return ok({dimensions:['partner','placement','placement_slot','calculation_scope'].map(s=>({apiName:'customEvent:'+s}))})
  const b=JSON.parse(req.body);calls.push(b)
  if(url.includes('webmasters'))return ok({rows:[{keys:b.dimensions.map(()=>'/cars/noah.html'),clicks:1,impressions:10,ctr:0.1,position:8}]})
  return ok({rows:[{dimensionValues:b.dimensions.map(x=>({value:x.name==='eventName'?'view_managed_affiliate':'(not set)'})),metricValues:b.metrics.map(()=>({value:'1'}))}],metadata:{timeZone:'Asia/Tokyo'}})
 }})
 assert.deepEqual(r.details.placementDimensions,['customEvent:partner','customEvent:placement','customEvent:placement_slot'])
 assert.equal(r.details.calculationRegistered,true)
 assert.equal(r.details.ga4CalculationEvents.rows[0].keys[1],'(not set)')
 assert(calls.some(x=>x.dimensions?.some(d=>d.name==='customEvent:calculation_scope')))
 assert.equal(r.health.status,'retrieved')
})
test('monthly retrieval health does not mark an unsettled source or mismatched calendar complete',async()=>{
 const r=await collectCarvistaGoogle({...opts,includeDetails:false,month:'2026-11',asOfDate:'2026-12-19',fetcher:async(url)=>url.includes('webmasters')?
  ok({rows:[{keys:[],clicks:3,impressions:30,ctr:.1,position:9}]}):ok({rows:[{metricValues:[{value:'5'},{value:'4'},{value:'20'}]}],metadata:{timeZone:'Asia/Tokyo'}})})
 assert(r.health.issues.some(x=>x.reason==='calendar-timezone-mismatch'));assert(r.health.issues.some(x=>x.reason==='month-not-settled'))
 assert.equal(r.health.status,'hold')
})

test('GA4-only rolling and monthly report never calls GSC even if a GSC token exists',async()=>{
 const calls=[]
 const r=await collectCarvistaGoogle({ga4Only:true,ga4End:opts.ga4End,gscToken:opts.gscToken,ga4Token:opts.ga4Token,month:'2026-11',asOfDate:'2026-12-19',ga4SettledThrough:'2026-12-17',fetcher:async(url,req)=>{
   assert(url.startsWith('https://analyticsdata.googleapis.com/'))
   assert.equal(req.headers.Authorization,'Bearer mock-ga4')
   calls.push(url)
   if(url.endsWith('/metadata'))return ok({dimensions:['partner','placement','placement_slot','calculation_scope'].map(s=>({apiName:'customEvent:'+s}))})
   const b=JSON.parse(req.body)
   return ok({rows:[{dimensionValues:b.dimensions.map(()=>({value:'sample'})),metricValues:b.metrics.map(()=>({value:'2'}))}],metadata:{timeZone:'Asia/Tokyo'}})
 }})
 assert.deepEqual(r.periods.map(p=>p.days),[7,28,90])
 assert(r.periods.every(p=>p.gsc.status==='skipped'&&p.gsc.window===null&&p.ga4.total.screenPageViews===2))
 assert.equal(r.details.gscPageQueries.status,'skipped')
 assert.equal(r.monthly.input.gscClicks,null)
 assert.equal(r.monthly.input.monthlyCoverage.gsc,null)
 assert.equal(r.monthly.input.pageViews,2)
 assert.equal(r.monthly.input.ga4ExportComplete,false)
 assert.equal(r.health.status,'retrieved')
 assert.equal(r.health.providerScope,'ga4-only')
 assert.deepEqual(r.health.heldSources,['gsc'])
 assert.equal(r.health.notifyOwner,false)
 assert.equal(calls.length,10)
 assert(!JSON.stringify(r).includes('mock-gsc'))
})

test('GA4-only probe is one call and rejects GSC inspection or dates before network',async()=>{
 let calls=0
 const only={ga4Only:true,ga4End:opts.ga4End,ga4Token:opts.ga4Token,probeOnly:true,fetcher:async(url)=>{
   calls++;assert(url.includes('analyticsdata.googleapis.com'))
   return ok({rows:[{metricValues:[{value:'1'},{value:'2'},{value:'3'}]}]})
 }}
 const r=await collectCarvistaGoogle(only)
 assert.equal(calls,1);assert.equal(r.health.status,'retrieved');assert.equal(r.details,null)
 await assert.rejects(collectCarvistaGoogle({...only,gscEnd:opts.gscEnd}))
 await assert.rejects(collectCarvistaGoogle({...only,probeOnly:false,inspectPaths:['/cars/noah.html']}))
 assert.equal(calls,1)
})

test('GA4-only missing or denied authentication is a GA4 hold, never GSC owner prompt or fake zero',async()=>{
 let calls=0
 const only={ga4Only:true,ga4End:opts.ga4End,includeDetails:false,fetcher:async()=>{
   calls++;return {ok:false,status:401}
 }}
 const missing=await collectCarvistaGoogle(only)
 assert.equal(calls,0);assert.equal(missing.health.status,'hold')
 assert(missing.health.issues.every(x=>x.source==='ga4'))
 const denied=await collectCarvistaGoogle({...only,ga4Token:opts.ga4Token})
 assert.equal(calls,1);assert(denied.periods.every(x=>x.ga4.reason==='authorization-expired-or-invalid'&&x.gsc.status==='skipped'))
 assert(denied.health.issues.every(x=>x.source==='ga4'))
})

test('GA4-only CLI requests only Analytics ADC scope and rejects conflicting options without network',async()=>{
 const {mkdtemp,writeFile,readFile,rm}=await import('node:fs/promises')
 const {tmpdir}=await import('node:os')
 const {join}=await import('node:path')
 const {spawnSync}=await import('node:child_process')
 const dir=await mkdtemp(join(tmpdir(),'carvista-ga4-cli-'))
 try{
   // Fake gcloud logs only arguments and fails, ensuring no real API request.
   const log=join(dir,'scope.txt'),out=join(dir,'report.json')
   await writeFile(join(dir,'gcloud'),'#!/bin/sh\nprintf "%s\\n" "$@" > "$SCOPE_LOG"\nexit 1\n',{mode:0o700})
   const env={PATH:dir+':/usr/bin:/bin',SCOPE_LOG:log}
   const args=['scripts/free-google-kpi.mjs','--ga4-only','--ga4-end=2026-12-18','--probe-only','--adc','--out='+out]
   const r=spawnSync(process.execPath,args,{env,encoding:'utf8'})
   assert.equal(r.status,1)
   const scope=await readFile(log,'utf8')
   assert(scope.includes('--scopes=https://www.googleapis.com/auth/analytics.readonly'))
   assert(!scope.includes('webmasters'))
   const report=JSON.parse(await readFile(out,'utf8'))
   assert.equal(report.periods[0].gsc.status,'skipped')
   assert.equal(report.periods[0].ga4.reason,'authorization-not-configured')
   assert.deepEqual(JSON.parse(r.stdout).heldSources,['gsc'])
   assert.equal(spawnSync(process.execPath,[...args,'--gsc-end=2026-12-16'],{env}).status,2)
 }finally{await rm(dir,{recursive:true,force:true})}
})

test('GA4 page/device rows and explicit stable detail window remain separate from all rolling and GSC totals',async()=>{
 const calls=[]
 const r=await collectCarvistaGoogle({...opts,ga4DetailsStart:'2026-12-10',fetcher:async(url,req)=>{
   const b=req.body?JSON.parse(req.body):null;calls.push({url,b})
   if(url.includes('webmasters'))return ok({rows:[{keys:b.dimensions.map(()=>'/cars/noah.html'),clicks:2,impressions:20,ctr:.1,position:8}]})
   if(url.endsWith('/metadata'))return ok({dimensions:['partner','placement','placement_slot','calculation_scope'].map(x=>({apiName:'customEvent:'+x}))})
   const dims=b.dimensions.map(x=>x.name)
   return ok({rows:[{dimensionValues:dims.map(x=>({value:x==='deviceCategory'?'mobile':'/cars/noah.html'})),metricValues:b.metrics.map(()=>({value:'5'}))}],rowCount:dims.join(',')==='pagePath,deviceCategory'?1001:1})
 }})
 assert.equal(r.periods[1].ga4.window.days,28)
 assert.deepEqual(r.details.ga4Window,{start:'2026-12-10',end:'2026-12-18',days:9})
 assert.equal(r.details.gscWindow.days,28)
 const pageDevice=calls.find(x=>x.b?.dimensions?.map(y=>y.name).join(',')==='pagePath,deviceCategory')
 assert.deepEqual(pageDevice.b.dateRanges,[{startDate:'2026-12-10',endDate:'2026-12-18'}])
 assert.equal(pageDevice.b.limit,'1000')
 assert.deepEqual(pageDevice.b.metrics,[{name:'screenPageViews'}])
 assert.equal(r.details.ga4PageDevices.rows[0].values.screenPageViews,5)
 assert.equal(r.details.ga4PageDevices.rows[0].keys[1],'mobile')
 assert.equal(r.details.ga4PageDevices.rowCount,1001)
 assert.equal(r.details.ga4PageDevices.returnedRowCount,1)
 assert.equal(r.details.ga4PageDevices.rowsTruncated,true)
 assert.equal(r.details.ga4PageDevices.coverage,'reported-rows-not-exhaustive')
 assert(calls.filter(x=>x.b?.dimensions?.some(d=>d.name==='eventName')).every(x=>x.b.dateRanges[0].startDate==='2026-12-10'))
 assert.equal(r.details.ga4Pages.rowsTruncated,false)
})

test('detail date guard rejects invalid range or hidden detail modes before any requests',async()=>{
 let calls=0
 const base={...opts,ga4Only:true,gscEnd:undefined,fetcher:async()=>{calls++;throw Error('no network')}}
 for(const extra of [{ga4DetailsStart:'2026-12-19'},{ga4DetailsStart:'2026-09-19'},{ga4DetailsStart:'2026-02-30'},{ga4DetailsStart:'2026-12-10',probeOnly:true},{ga4DetailsStart:'2026-12-10',includeDetails:false}])
   await assert.rejects(collectCarvistaGoogle({...base,...extra}))
 assert.equal(calls,0)
})

test('row count absent remains unknown and inconsistent API response fails closed',async()=>{
 const r=await collectCarvistaGoogle({ga4Only:true,ga4End:opts.ga4End,ga4Token:'mock',fetcher:async(url,req)=>{
   if(url.endsWith('/metadata'))return ok({dimensions:[]})
   const b=JSON.parse(req.body)
   const dims=b.dimensions.map(x=>x.name)
   return ok({rows:[{dimensionValues:dims.map(()=>({value:'sample'})),metricValues:b.metrics.map(()=>({value:'3'}))}],...(dims.join(',')==='pagePath,deviceCategory'?{rowCount:0}:{})})
 }})
 assert.equal(r.details.ga4Pages.rowsTruncated,null)
 assert.equal(r.details.ga4PageDevices.reason,'invalid-response')
 assert(r.health.issues.some(x=>x.section==='ga4PageDevices'))
})
