import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { qaNetworkAction, validateQaOrigin, installQaNetworkGuard, qaFirstPartyUrl } from '../scripts/carvista-qa-network-guard.mjs'
let externalHits=0,writes=0
const start=async handler=>{
 const server=createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r))
 return {server,origin:'http://127.0.0.1:'+server.address().port}
}
const external=await start((req,res)=>{externalHits++;res.end('unexpected')})
const local=await start((req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD')writes++
 if(req.url==='/bounce'){res.writeHead(302,{location:external.origin+'/redirect'});res.end();return}
 res.end('first party')
})
let routeHandler,wsHandler
const ctx={route:async(pattern,handler)=>{assert.equal(pattern,'**/*');routeHandler=handler},routeWebSocket:async(pattern,handler)=>{assert.equal(pattern,'**/*');wsHandler=handler}}
try{
 assert.equal(validateQaOrigin('https://carvista.jp'),'https://carvista.jp')
 assert.equal(qaFirstPartyUrl(local.origin,'/path'),local.origin+'/path')
 assert.throws(()=>qaFirstPartyUrl(local.origin,'//example.invalid/'),/Non-first-party/)
 assert.throws(()=>qaFirstPartyUrl(local.origin,external.origin+'/redirect'),/Non-first-party/)
 for(const bad of ['https://carvista.jp.evil.invalid','https://carvista.jp/','http://carvista.jp','https://evil.invalid','http://127.0.0.1:8177/path'])assert.throws(()=>validateQaOrigin(bad))
 await assert.rejects(installQaNetworkGuard({},local.origin),/WebSocket/)
 const stats=await installQaNetworkGuard(ctx,local.origin)
 const dispatch=async(url,method='GET',type='document')=>{
   let result
   await routeHandler({request:()=>({url:()=>url,method:()=>method,resourceType:()=>type}),
     fetch:async opts=>{assert.equal(opts.maxRedirects,0);assert.equal(opts.maxRetries,0);const r=await fetch(url,{method,redirect:'manual'});return {status:()=>r.status,headers:()=>Object.fromEntries(r.headers),dispose:async()=>{await r.body?.cancel()}}},
     fulfill:async opts=>{result=opts.response?'first-party':opts.contentType},abort:async reason=>{result=reason}})
   return result
 }
 let checks=0
 for(const path of ['/first','/second','/second']){
   assert.equal(await dispatch(local.origin+path),'first-party');checks++
   for(const host of ['www10','www19','www15','www12']){
     assert.equal(await dispatch('https://'+host+'.a8.net/0.gif?fixture=1','GET','image'),'image/gif');checks++
   }
   assert.equal(await dispatch('https://www.googletagmanager.com/gtag/js?fixture=1','GET','script'),'application/javascript');checks++
   assert.equal(await dispatch('https://px.a8.net/fixture'),'blockedbyclient');checks++
   assert.equal(await dispatch(external.origin+'/pixel','GET','image'),'blockedbyclient');checks++
   assert.equal(await dispatch(local.origin+'/bounce'),'blockedbyclient');checks++
   assert.equal(await dispatch(local.origin+'/write','POST','fetch'),'blockedbyclient');checks++
   assert.equal(await dispatch('https://www12.a8.net.evil.invalid/0.gif','GET','image'),'blockedbyclient');checks++
   let closed=false;wsHandler({close:()=>{closed=true}});assert.ok(closed);checks++
 }
 assert.equal(stats.firstParty,3);assert.equal(stats.mockedPixel,12);assert.equal(stats.mockedScript,3)
 assert.equal(stats.deniedRedirect,3);assert.equal(stats.denied,15);assert.equal(stats.fetchFailure,0)
 assert.equal(externalHits,0);assert.equal(writes,0)
 console.log(JSON.stringify({dispatchChecks:checks,stats,externalServerHits:externalHits,firstPartyWrites:writes}))
}finally{await Promise.all([new Promise(r=>local.server.close(r)),new Promise(r=>external.server.close(r))])}
