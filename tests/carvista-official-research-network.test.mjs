import test from 'node:test'
import assert from 'node:assert/strict'
import {installOfficialResearchNetworkGuard,installQaNetworkGuard} from '../scripts/carvista-qa-network-guard.mjs'
test('official archive browser accepts only explicitly reviewed HTTPS read requests, never redirect, ad, analytics or socket',async()=>{
 let handler,socketHandler,fetches=0
 const decisions=[]
 const context={route:async(pattern,fn)=>{assert.equal(pattern,'**/*');handler=fn},routeWebSocket:async(pattern,fn)=>{assert.equal(pattern,'**/*');socketHandler=fn}}
 const stats=await installOfficialResearchNetworkGuard(context,href=>['www.example.invalid','search-mmc.dga.jp','px.a8.net'].includes(new URL(href).hostname))
 async function mock(url,method='GET',status=200,location){let result
  await handler({request:()=>({url:()=>url,method:()=>method,resourceType:()=> 'document'}),
   fetch:async opts=>{assert.equal(opts.maxRedirects,0);fetches++;return {status:()=>status,headers:()=>location?{location}:{},dispose:async()=>{}}},
   fulfill:async()=>{result='allowed'},abort:async reason=>{result=reason}})
  decisions.push(result);return result
 }
 assert.equal(await mock('https://www.example.invalid/archive'),'allowed')
 assert.equal(await mock('https://search-mmc.dga.jp/list'),'allowed')
 assert.equal(await mock('https://www.example.invalid/bounce','GET',302,'https://px.a8.net/svt/ejp'),'blockedbyclient')
 for(const url of ['https://px.a8.net/svt/ejp','https://www12.a8.net/0.gif','https://www.google-analytics.com/g/collect','https://www.example.invalid.evil.invalid/','http://www.example.invalid/','https://credential@www.example.invalid/'])assert.equal(await mock(url),'blockedbyclient')
 assert.equal(await mock('https://search-mmc.dga.jp/post','POST'),'blockedbyclient')
 let closed=false;await socketHandler({close:()=>{closed=true}});assert(closed)
 assert.equal(fetches,3);assert.equal(stats.firstParty,2);assert.equal(stats.deniedRedirect,1);assert.equal(stats.denied,8)
 assert.equal(stats.mockedPixel,0)
})
test('guard fails closed without WebSocket interception',async()=>{
 await assert.rejects(installQaNetworkGuard({route:async()=>{}},'https://carvista.jp'),/WebSocket/)
})
