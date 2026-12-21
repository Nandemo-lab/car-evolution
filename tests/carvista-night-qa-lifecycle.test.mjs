import test from 'node:test'
import assert from 'node:assert/strict'
import {installQaNetworkGuard,closeGuardedContext,closeGuardedPage,closeGuardedBrowser,addGuardedRoute} from '../scripts/night-qa-guard-lifecycle.mjs'
import {transformFixedLiveReviewer,stageFixedLiveReviewers} from '../scripts/carvista-night-live-browser-overlay.mjs'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,readdirSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
const origin='http://127.0.0.1:4182'
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}}
function context(){
 const ctx={handlers:[],ws:null,closed:false,routeWebSocket:async(_,h)=>{ctx.ws=h},route:async(_,h)=>ctx.handlers.push(h),close:async()=>{ctx.closed=true}}
 return ctx
}
function route(url,{status=200,location,dispose=async()=>{},method='GET',type='document',abortError,fetchError}={}){
 const calls=[]
 const r={calls,request:()=>({url:()=>url,method:()=>method,resourceType:()=>type}),fetch:async opts=>{calls.push(['fetch',opts]);if(fetchError)throw fetchError;return {status:()=>status,headers:()=>location?{location}:{},dispose:async()=>{calls.push(['dispose']);await dispose()}}},fulfill:async opts=>{calls.push(['fulfill',opts.status??'response'])},abort:async reason=>{calls.push(['abort',reason]);if(abortError)throw abortError},fallback:async()=>{calls.push(['fallback'])}}
 return r
}
test('same fixed guard intercepts ads, analytics, WebSockets and cross-origin redirects without real fetch',async()=>{
 const ctx=context();const stats=await installQaNetworkGuard(ctx,origin)
 const handler=ctx.handlers[0]
 for(const [url,type,action] of [['https://www12.a8.net/0.gif','image','fulfill'],['https://www.googletagmanager.com/gtag/js','script','fulfill'],['https://px.a8.net/svt/ejp','document','abort'],['https://example.org/','image','abort']]){
  const r=route(url,{type});await handler(r);assert.equal(r.calls[0][0],action);assert(!r.calls.some(x=>x[0]==='fetch'))
 }
 const redir=route(origin+'/redirect',{status:302,location:'https://px.a8.net/svt/ejp'});await handler(redir)
 assert.deepEqual(redir.calls.map(x=>x[0]),['fetch','dispose','abort'])
 assert.deepEqual(redir.calls[0][1],{maxRedirects:0,maxRetries:0})
 let ws=0;await ctx.ws({close:()=>ws++});assert.equal(ws,1);assert.equal(stats.deniedRedirect,1)
 await closeGuardedContext(ctx);assert(ctx.closed)
})
test('context shutdown waits for response disposal; new requests denied before closure; no unroute',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin)
 const gate=deferred(),started=deferred(),r=route(origin+'/a',{dispose:async()=>{started.resolve();await gate.promise}})
 const request=ctx.handlers[0](r);await started.promise
 const closing=closeGuardedContext(ctx)
 assert(!ctx.closed)
 const later=route(origin+'/later');await ctx.handlers[0](later);assert.deepEqual(later.calls,[['abort','blockedbyclient']])
 const ad=route('https://px.a8.net/svt/ejp');await ctx.handlers[0](ad);assert.deepEqual(ad.calls,[['abort','blockedbyclient']])
 gate.resolve();await request;await closing;assert(ctx.closed);assert.equal(ctx.handlers.length,1)
})
test('closing one page drains its active routes and permits the next page only after close',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin)
 const gate=deferred(),started=deferred(),r=route(origin+'/page',{dispose:async()=>{started.resolve();await gate.promise}})
 const req=ctx.handlers[0](r);await started.promise
 let closed=false;const page={context:()=>ctx,close:async()=>{closed=true}}
 const closing=closeGuardedPage(page);assert(!closed)
 const during=route(origin+'/new');await ctx.handlers[0](during);assert.equal(during.calls[0][0],'abort')
 gate.resolve();await req;await closing;assert(closed);assert(!ctx.closed)
 const next=route(origin+'/next');await ctx.handlers[0](next);assert.equal(next.calls[0][0],'fetch')
 await closeGuardedContext(ctx)
})
test('ordinary response disposal failure remains a failure; never ignore generic route failures',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin)
 const gate=deferred(),started=deferred(),err=Error('apiResponse.dispose: Target page, context or browser has been closed')
 const r=route(origin+'/a',{dispose:async()=>{started.resolve();await gate.promise}})
 const req=ctx.handlers[0](r);await started.promise
 const close=closeGuardedContext(ctx);const assertions=Promise.all([assert.rejects(req,err),assert.rejects(close,err)])
 gate.reject(err);await assertions;assert(!ctx.closed)
 await closeGuardedContext(ctx)
})
test('new abort with known closed-target error may settle during explicit target close; other failures not ignored',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin)
 const known=Error('route.abort: Target page, context or browser has been closed')
 ctx.close=async()=>{
  const req=route(origin+'/late',{abortError:known});await ctx.handlers[0](req);assert.equal(req.calls[0][0],'abort');ctx.closed=true
 }
 await closeGuardedContext(ctx);assert(ctx.closed)
 const ctx2=context();await installQaNetworkGuard(ctx2,origin)
 ctx2.close=async()=>ctx2.handlers[0](route(origin+'/late',{abortError:Error('different error')}))
 await assert.rejects(closeGuardedContext(ctx2),/different error/)
})
test('additional transfer blocker uses same drain and refuses new registration while closing',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin)
 const gate=deferred(),started=deferred()
 await addGuardedRoute(ctx,'**/*',async r=>{started.resolve();await gate.promise;await r.abort('blockedbyclient')})
 const r=route(origin+'/transfer');const req=ctx.handlers[1](r);await started.promise
 const c=closeGuardedContext(ctx);assert(!ctx.closed);assert.throws(()=>addGuardedRoute(ctx,'**/*',()=>{}),/shutdown/)
 gate.resolve();await req;await c;assert(ctx.closed)
})
test('browser close drains contexts before target shutdown; unguarded context fails closed',async()=>{
 const ctx=context();await installQaNetworkGuard(ctx,origin);const gate=deferred(),start=deferred()
 const req=ctx.handlers[0](route(origin+'/a',{dispose:async()=>{start.resolve();await gate.promise}}));await start.promise
 let closed=false;const browser={contexts:()=>[ctx],close:async()=>{assert(ctx.closed);closed=true}}
 const c=closeGuardedBrowser(browser);assert(!closed);gate.resolve();await req;await c;assert(closed)
 await assert.rejects(closeGuardedBrowser({contexts:()=>[context()],close:async()=>{}}),/without the QA lifecycle guard/)
})
test('unsafe transport policy or unknown source cannot be admitted',async()=>{
 await assert.rejects(installQaNetworkGuard(context(),'https://example.org'),/exact published origin/)
 assert.throws(()=>transformFixedLiveReviewer('unknown.mjs',Buffer.from('test')),/unknown fixed reviewer/)
 assert.throws(()=>transformFixedLiveReviewer('affiliate-dom-gate.mjs',Buffer.from('modified')),/blob mismatch/)
})
test('reviewer overlay construction is exact, repeatable, and changed outputs fail closed',{skip:!process.env.CARVISTA_FIXED_REVIEWER_FIXTURES},()=>{
 const tmp=mkdtempSync(join(tmpdir(),'carvista-guard-overlay-'))
 try{
  for(const name of readdirSync(process.env.CARVISTA_FIXED_REVIEWER_FIXTURES).filter(n=>!n.startsWith('night-reviewed-')))copyFileSync(join(process.env.CARVISTA_FIXED_REVIEWER_FIXTURES,name),join(tmp,name))
  const rows=stageFixedLiveReviewers(tmp);assert.equal(rows.length,8)
  assert.deepEqual(stageFixedLiveReviewers(tmp),rows)
  for(const row of rows){
   const original=readFileSync(join(tmp,row.source));assert.equal(readFileSync(join(tmp,row.output),'utf8'),transformFixedLiveReviewer(row.source,original))
  }
  writeFileSync(join(tmp,rows[0].output),'tampered')
  assert.throws(()=>stageFixedLiveReviewers(tmp),/changed existing reviewer overlay/)
 }finally{rmSync(tmp,{recursive:true,force:true})}
})
