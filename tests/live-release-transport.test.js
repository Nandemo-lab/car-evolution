import test from 'node:test'
import assert from 'node:assert/strict'
import { createTransportReader, isRetryableTransportError } from '../scripts/live-release-transport.mjs'
const url='https://carvista.jp/example.html'
const timeout=()=>new DOMException('timed out','TimeoutError')
const response=(status=200)=>new Response('fixture',{status})
test('one transport timeout is retried and recorded; content still verified by caller',async()=>{
 let calls=0
 const r=createTransportReader({delay:async()=>{},fetcher:async()=>{if(++calls===1)throw timeout();return response()}})
 const result=await r.read(url)
 assert.equal(result.body,'fixture'); assert.equal(calls,2)
 assert.deepEqual(r.retries,[{path:'/example.html',reason:'TimeoutError',recovered:true,status:200}])
})
test('persistent timeouts fail closed and do not retry twice',async()=>{
 let calls=0;const r=createTransportReader({delay:async()=>{},fetcher:async()=>{calls++;throw timeout()}})
 await assert.rejects(r.read(url),{name:'TimeoutError'});assert.equal(calls,2);assert.equal(r.retries[0].recovered,false)
})
test('404 and 503 never receive transport retries',async()=>{
 for(const status of [404,503]){
  let calls=0;const r=createTransportReader({fetcher:async()=>{calls++;return response(status)}})
  assert.equal((await r.read(url)).status,status);assert.equal(calls,1);assert.equal(r.retries.length,0)
 }
})
test('body timeout is retried; binary content is not altered',async()=>{
 let calls=0; const r=createTransportReader({delay:async()=>{},fetcher:async()=>++calls===1?{arrayBuffer:async()=>{throw timeout()}}:new Response(new Uint8Array([1,2,3]))})
 assert.deepEqual((await r.read(url,{binary:true})).body,Buffer.from([1,2,3]));assert.equal(calls,2)
})
test('maximum is global; non-transport errors fail closed',async()=>{
 let calls=0; const r=createTransportReader({maxRetries:1,delay:async()=>{},fetcher:async()=>{calls++;throw timeout()}})
 await assert.rejects(r.read(url));await assert.rejects(r.read(url));assert.equal(calls,3);assert.equal(r.retries.length,1)
 assert.equal(isRetryableTransportError(new Error('invalid body')),false)
 assert.equal(isRetryableTransportError(new DOMException('aborted','AbortError')),false)
 assert.equal(isRetryableTransportError(new TypeError('fetch failed',{cause:{code:'ECONNRESET'}})),true)
})
