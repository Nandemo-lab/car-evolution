// All-published-route isolated Chromium regression. No external transmissions,
// no ad clicks, no deployment. Technical sweep only, NOT a design score.
// node scripts/r8-full-sweep.mjs --origin http://127.0.0.1:4176 --stage /tmp/protected-stage --contract /tmp/ad-paths.json --output /tmp/full-sweep.json
import fs from 'node:fs/promises'
import {appendFileSync} from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import {chromium} from 'playwright'

const args=Object.fromEntries(Array.from({length:Math.floor((process.argv.length-2)/2)},(_,i)=>[process.argv[2+i*2],process.argv[3+i*2]]))
const positional=process.argv.slice(2)
const option=(key,index)=>args['--'+key]??(!positional[0]?.startsWith('--')?positional[index]:undefined)
const reportPath=path.resolve(option('output',3)||'full-sweep.json')
const journal=reportPath+'.rows.ndjson'
const report={schema:1,mode:'protected-stage real Chromium sweep',startedAt:new Date().toISOString(),releaseAllowed:false,publicationPerformed:false,pass:false,rows:[],limitations:['Local Chromium emulation, not physical devices or public CDN; sweep inspects initial hydrated DOM, not every interaction or scroll-depth image.','Network allowlist is local HTTP GET/HEAD only; external HTTP(S) and WebSocket requests blocked; never click partner links.','DOM indexability metadata checked against publish contract; isolated transport can intentionally send noindex headers.']};
const canon='https://carvista.jp'
const digest='a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0'
const expect=(v,m)=>{if(!v)throw Error(m)}
function checkOrigin(value){
 const u=new URL(value);
 expect(u.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname)&&u.port&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash,'Full sweep accepts loopback HTTP with explicit port only');
 return u.origin
}
function bounded(key, fallback,min,max){
 const n=Number(process.env[key]||fallback);expect(Number.isInteger(n)&&n>=min&&n<=max,key+' outside bounds');return n
}
const safePath=p=>typeof p==='string'&&p.startsWith('/')&&!p.startsWith('//')&&!p.includes('?')&&!p.includes('#')&&!p.includes('..')
let browser
let expectedJobs=[]
let fatal=null
const contexts=[]
const wheel={externalBlocked:0,blockedLocalMutations:0,localGetHead:0,webSocketsBlocked:0}
const beginning=performance.now()
await fs.mkdir(path.dirname(reportPath),{recursive:true})
await fs.writeFile(journal,'')
try {
 const origin=checkOrigin(option('origin',0)||'http://127.0.0.1:4176')
 const stage=option('stage',1),contract=option('contract',2)
 expect(stage&&contract,'stage and contract required')
 const manifest=JSON.parse(await fs.readFile(path.join(stage,'phase-n-release-manifest.json'),'utf8'))
 expect(Array.isArray(manifest.evidence)&&Array.isArray(manifest.deferredWithoutRedirect),'Invalid stage manifest shape')
 const publicPaths=manifest.evidence.map(row=>row.path),heldPaths=manifest.deferredWithoutRedirect
 expect(publicPaths.length===1018&&new Set(publicPaths).size===1018&&heldPaths.length===25&&new Set(heldPaths).size===25&&publicPaths.every(safePath)&&heldPaths.every(safePath),'Unexpected public/held counts or invalid paths')
 const held=new Set(heldPaths),published=new Set(publicPaths)
 expect(publicPaths.every(p=>!held.has(p)),'Held/public intersection')
 expect(manifest.protectionOverlay?.lockCount===27,'Must test protected overlay containing all 27 SEO locks')
 const bytes=await fs.readFile(contract)
 expect(createHash('sha256').update(bytes).digest('hex')===digest,'Approved ad contract SHA256 mismatch')
 const ads=JSON.parse(bytes),adRoutes=Object.keys(ads)
 expect(adRoutes.length===64&&adRoutes.every(p=>published.has(p)&&Array.isArray(ads[p])&&ads[p].every(x=>typeof x.href==='string'&&typeof x.visible==='boolean')),'Expected 64 approved public ad routes with exact href/visibility rows')
 const concurrency=bounded('CARVISTA_SWEEP_CONCURRENCY',5,4,6)
 const wallMs=bounded('CARVISTA_SWEEP_MAX_MS',960000,60000,1800000)
 const navMs=bounded('CARVISTA_SWEEP_NAV_TIMEOUT_MS',12000,2000,20000)
 report.origin=origin
 report.candidateSha=manifest.sourceVersion??manifest.sourceSha??manifest.sourceCommit??null
 report.overlayPayload=manifest.protectionOverlay?.overlayPayload??null
 report.adContractSha256=digest
 report.concurrency=concurrency
 report.maxWallMs=wallMs
 report.expectedPublicRoutes=publicPaths.length
 report.expectedHeldRoutes=heldPaths.length
 report.expectedAdRoutes=adRoutes.length
 report.expectedAdChecks=128
 // Keep ad-critical cases and held paths early. Interleave widths across workers
 // to avoid starving a viewport if CI hits its bounded wall deadline.
 const prioritized=[...publicPaths].sort((a,b)=>Number(Boolean(ads[b]))-Number(Boolean(ads[a]))||a.localeCompare(b))
 expectedJobs=[...heldPaths.sort().map(route=>({route,width:390,held:true})),...prioritized.flatMap(route=>[390,1440].map(width=>({route,width,held:false})))]
 report.expectedRows=expectedJobs.length
 const launch={headless:true,args:['--disable-background-networking','--disable-dev-shm-usage','--disable-sync','--disable-default-apps','--no-first-run','--no-default-browser-check']}
 if(process.env.CARVISTA_CHROMIUM_EXECUTABLE)launch.executablePath=process.env.CARVISTA_CHROMIUM_EXECUTABLE
 browser=await chromium.launch(launch)
 report.chromiumVersion=browser.version()
 let cursor=0,checksAd=0
 const completed=new Set()
 function save(row){
   report.rows.push(row);completed.add(row.width+' '+row.route);
   appendFileSync(journal,JSON.stringify(row)+'\n');
   if(report.rows.length%100===0||!row.pass)console.log(JSON.stringify({checked:report.rows.length,total:expectedJobs.length,route:row.route,width:row.width,pass:row.pass,failures:row.failures?.slice(0,4)}))
 }
 async function makePage(width){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:960},deviceScaleFactor:1,isMobile:width===390,hasTouch:width===390,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'})
   contexts.push(ctx)
   await ctx.route('**/*',route=>{
     const req=route.request()
     const u=new URL(req.url())
     if(u.origin===origin&&['GET','HEAD'].includes(req.method())){wheel.localGetHead++;return route.continue()}
     if(u.origin===origin)wheel.blockedLocalMutations++;else wheel.externalBlocked++
     return route.abort('blockedbyclient')
   })
   // Block all socket transport (no origin in a browser test needs sockets).
   expect(typeof ctx.routeWebSocket==='function','Playwright must support context.routeWebSocket to guarantee socket blocking')
   await ctx.routeWebSocket('**/*',socket=>{wheel.webSocketsBlocked++;return socket.close()})
   const page=await ctx.newPage()
   page.setDefaultNavigationTimeout(navMs)
   page.setDefaultTimeout(Math.min(5000,navMs))
   const state={row:null}
   page.on('pageerror',err=>{if(state.row)state.row.pageErrors.push(String(err).slice(0,350))})
   page.on('response',res=>{if(!state.row)return;const url=new URL(res.url());if(url.origin===origin&&res.status()>=400&&res.request().resourceType()!=='document')state.row.localAssetErrors.push({url:url.pathname,status:res.status()})})
   page.on('requestfailed',req=>{if(!state.row)return;const url=new URL(req.url()),err=req.failure()?.errorText||'';if(url.origin===origin&&!err.includes('ERR_ABORTED')&&!err.includes('blockedbyclient')&&req.resourceType()!=='document')state.row.localAssetErrors.push({url:url.pathname,error:err})})
   return{ctx,page,state}
 }
 async function snapshot(page){
   return page.evaluate(({canonicalOrigin,localOrigin})=>{
     const metas=[...document.querySelectorAll('meta[name]')].filter(m=>['robots','googlebot','bingbot'].includes(m.name.toLowerCase())).map(m=>({name:m.name.toLowerCase(),content:m.content}))
     const dests=[...document.querySelectorAll('a[href]')].flatMap(a=>{try{const u=new URL(a.href);return u.origin===canonicalOrigin||u.origin===localOrigin?[u.pathname]:[]}catch{return[]}})
     const adAnchors=[...document.querySelectorAll('a[href]')].filter(a=>/a8\.net/i.test(a.href)).map(a=>({href:a.href,visible:!!a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'}))
     return{
       width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body?.scrollWidth??null,
       ready:window.__carvistaStageGuardReady===true,
       canonical:[...document.querySelectorAll('link[rel~=canonical]')].map(a=>a.getAttribute('href')),
       metas,h1:(document.querySelector('h1')?.textContent||'').trim(),main:!!document.querySelector('main'),
       heroTitle:(document.querySelector('#hero-title')?.textContent||'').trim(),
       links:[...new Set(dests)],ads:adAnchors,
       loadedImageFailures:[...document.querySelectorAll('img[src]')].filter(i=>!i.hidden&&i.complete&&i.naturalWidth===0&&i.getClientRects().length&&getComputedStyle(i).visibility!=='hidden'&&new URL(i.currentSrc||i.src,location.href).origin===localOrigin).map(i=>(i.currentSrc||i.src).slice(0,280)),
     }
   },{canonicalOrigin:canon,localOrigin:origin})
 }
 // Each worker uses one context/page per viewport, recycled every 80 navigations.
 // This retains browser realism yet bounds memory. Clear web storage per navigation
 // by new pages only when recycling; no user forms or stored data are ever entered.
 async function worker(){
   let slots=new Map()
   try{
     while(cursor<expectedJobs.length&&performance.now()-beginning<wallMs){
       const job=expectedJobs[cursor++]
       const r={route:job.route,width:job.width,held:job.held,status:null,pass:false,failures:[],pageErrors:[],localAssetErrors:[],durationMs:null}
       const started=performance.now()
       let slot=slots.get(job.width)
       try{
         if(!slot||slot.uses>=80){if(slot)await slot.ctx.close();slot=await makePage(job.width);slot.uses=0;slots.set(job.width,slot)}
         slot.uses++;slot.state.row=r;
         const page=slot.page
         const resp=await page.goto(origin+job.route,{waitUntil:'load',timeout:navMs})
         r.status=resp?.status()??null
         const final=new URL(page.url())
         if(final.origin!==origin||final.pathname!==job.route)r.failures.push('Unexpected redirect: '+final.origin+final.pathname)
         if(job.held){
           if(r.status!==404)r.failures.push('Held path not HTTP 404')
           // These intentionally omitted pages must not become live/ad click surfaces.
           const data=await snapshot(page);r.ads=data.ads;r.guardReady=data.ready
           if(data.ads.length)r.failures.push('Held page contains A8 link')
           if(data.canonical.includes(canon+job.route))r.failures.push('Held page presents its own publish canonical')
         }else{
           if(r.status!==200)r.failures.push('Not HTTP 200')
           await page.waitForFunction(()=>window.__carvistaStageGuardReady===true,{}, {timeout:4000})
           if(job.route.startsWith('/cars/'))await page.waitForFunction(()=>document.querySelector('#hero-title')?.textContent.trim(),{}, {timeout:3000}).catch(()=>{})
           await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1200))])).catch(()=>{})
           await page.evaluate(()=>new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve()}};requestAnimationFrame(()=>requestAnimationFrame(finish));setTimeout(finish,150)}))
           let data=await snapshot(page)
           // Hydrated ad inserts may be scheduled at DOM-ready. Retry only if
           // mismatched, never rewrite the observed href or its visibility.
           const want=ads[job.route]??[]
           if(JSON.stringify(data.ads)!==JSON.stringify(want)){await page.waitForTimeout(450);data=await snapshot(page)}
           const linkHeld=data.links.filter(link=>held.has(link));r.heldLinks=linkHeld
           r.guardReady=data.ready;r.actualWidth=data.width;r.scrollWidth=data.scrollWidth;r.bodyWidth=data.bodyWidth;r.canonical=data.canonical;r.noindex=data.metas.some(m=>/(?:^|[\s,;])(?:noindex|none)(?:$|[\s,;])/i.test(m.content))
           r.h1=data.h1;r.linkCount=data.links.length;r.ads=data.ads;r.expectedAds=want;r.loadedImageFailures=data.loadedImageFailures
           if(data.width!==job.width)r.failures.push('Viewport width differs from requested')
           if(data.scrollWidth>job.width+1||data.bodyWidth>job.width+1)r.failures.push('Horizontal document overflow')
           if(!data.ready)r.failures.push('Stage network guard not ready')
           if(data.canonical.length!==1||data.canonical[0]!==canon+job.route)r.failures.push('Canonical mismatch')
           if(r.noindex)r.failures.push('Unexpected DOM noindex')
           if(!data.h1||!data.main)r.failures.push('Main heading or content missing')
           if(job.route.startsWith('/cars/')&&!data.heroTitle)r.failures.push('Vehicle runtime not hydrated')
           if(linkHeld.length)r.failures.push('Held public destination leaked')
           if(data.loadedImageFailures.length)r.failures.push('Visible loaded image failure')
           if(JSON.stringify(data.ads)!==JSON.stringify(want))r.failures.push('Approved A8 identity/visibility drift or unexpected ad')
           if(Object.hasOwn(ads,job.route)){checksAd++;r.adContractChecked=true}
         }
       }catch(e){
         r.failures.push(String(e).slice(0,500));
         // Close corrupted page/context, never assume its following navigation valid.
         if(slot){await slot.ctx.close().catch(()=>{});slots.delete(job.width)}
       }finally{
         if(slot)slot.state.row=null
       }
       if(r.pageErrors.length)r.failures.push('JavaScript error')
       if(r.localAssetErrors.length)r.failures.push('Local resource failed')
       r.durationMs=Math.round(performance.now()-started);r.pass=r.failures.length===0
       save(r)
     }
   }finally{for(const slot of slots.values())await slot.ctx.close().catch(()=>{})}
 }
 await Promise.all(Array.from({length:concurrency},worker))
 report.actualAdChecks=checksAd
 report.actualRows=completed.size
 // Incomplete sweeps are explicit failed rows, never silently omitted or passed.
 for(const job of expectedJobs)if(!completed.has(job.width+' '+job.route)){
   report.rows.push({...job,status:null,pass:false,unverified:true,failures:['Unverified: bounded runtime elapsed before this navigation']})
 }
 report.publicCompleted=report.rows.filter(r=>!r.held&&!r.unverified).length
 report.heldCompleted=report.rows.filter(r=>r.held&&!r.unverified).length
 report.failedRows=report.rows.filter(r=>!r.pass).length
 report.pass=report.actualRows===expectedJobs.length&&report.failedRows===0&&checksAd===128&&wheel.blockedLocalMutations===0
}catch(e){fatal=String(e);console.error(fatal)}
finally{
 for(const ctx of contexts)await ctx.close().catch(()=>{})
 if(browser)await browser.close().catch(()=>{})
 report.fatal=fatal
 report.finishedAt=new Date().toISOString()
 report.durationMs=Math.round(performance.now()-beginning)
 report.externalRequestsBlocked=wheel.externalBlocked
 report.blockedLocalMutations=wheel.blockedLocalMutations
 report.localGetHead=wheel.localGetHead
 report.webSocketsBlocked=wheel.webSocketsBlocked
 report.outboundExternalAllowed=0
 report.realAdClicks=0
 report.rows.sort((a,b)=>(a.route||'').localeCompare(b.route||'')||a.width-b.width)
 if(fatal)report.pass=false
 await fs.writeFile(reportPath,JSON.stringify(report,null,2)+'\n')
 console.log(JSON.stringify({pass:report.pass,expectedRows:report.expectedRows,actualRows:report.actualRows,failedRows:report.failedRows,actualAdChecks:report.actualAdChecks,externalRequestsBlocked:report.externalRequestsBlocked,blockedLocalMutations:report.blockedLocalMutations,fatal:report.fatal}))
 if(!report.pass)process.exitCode=1
}
