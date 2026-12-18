import test from 'node:test'
import assert from 'node:assert/strict'
import {qaRequestAction,expectedManagedPlacement,installMobileQaNetworkGuard} from '../scripts/mobile-qa-request-policy.mjs'
const origin='https://carvista.jp'
test('browser gate allows only first-party read-only traffic and mocks exact pixels locally',()=>{
  assert.equal(qaRequestAction(origin,origin+'/page.html','GET','document'),'allow')
  assert.equal(qaRequestAction(origin,origin+'/collect','POST','xhr'),'deny')
  assert.equal(qaRequestAction(origin,'https://px.a8.net/svt/ejp','GET','document'),'deny')
  assert.equal(qaRequestAction(origin,'https://www10.a8.net/0.gif?sample=none','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www19.a8.net/0.gif','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www10.a8.net/other','GET','image'),'deny')
  assert.equal(qaRequestAction(origin,'https://www10.a8.net.example.com/0.gif','GET','image'),'deny')
  assert.equal(qaRequestAction(origin,'https://www.googletagmanager.com/gtag/js','GET','script'),'mock-script')
  assert.equal(qaRequestAction(origin,'https://www.google-analytics.com/g/collect','POST','xhr'),'deny')
  assert.equal(qaRequestAction(origin,'https://static.cloudflareinsights.com/beacon.min.js/v123abcdef','GET','script'),'mock-script')
  assert.equal(qaRequestAction(origin,'https://static.cloudflareinsights.com/unknown.js','GET','script'),'deny')
  assert.equal(qaRequestAction(origin,origin+'/cdn-cgi/rum','POST','xhr'),'deny')
  assert.equal(qaRequestAction(origin,'https://example.com/image.jpg','GET','image'),'deny')
})
test('managed baseline expects only authorized nonlegacy slots before expiry',()=>{
  const pin={managedAffiliate:true,managedReviewBy:'2026-12-30T23:09:00Z',approvedValuationPaths:['/legacy','/valuation'],approvedPurchasePaths:['/purchase']}
  const legacy=new Set(['/legacy']), before=Date.parse('2026-12-18T00:00:00Z')
  assert.equal(expectedManagedPlacement('/legacy',pin,legacy,before),null)
  assert.equal(expectedManagedPlacement('/valuation',pin,legacy,before),'valuation')
  assert.equal(expectedManagedPlacement('/purchase',pin,legacy,before),'usedCarSearch')
  assert.equal(expectedManagedPlacement('/unknown',pin,legacy,before),null)
  assert.equal(expectedManagedPlacement('/purchase',pin,legacy,Date.parse(pin.managedReviewBy)),null)
})

test('installed guard never continues a third-party click or impression request',async()=>{
  let handler
  const counts=await installMobileQaNetworkGuard({route:async(pattern,callback)=>{assert.equal(pattern,'**/*');handler=callback}},origin)
  const actions=[]
  const req=(url,method,type)=>handler({request:()=>({url:()=>url,method:()=>method,resourceType:()=>type}),continue:()=>{actions.push('continued')},fulfill:opts=>{actions.push(opts.contentType)},abort:()=>{actions.push('denied')}})
  await req(origin+'/cars/voxy.html','GET','document')
  await req('https://www19.a8.net/0.gif','GET','image')
  await req('https://px.a8.net/svt/ejp','GET','document')
  await req('https://www.googletagmanager.com/gtag/js','GET','script')
  assert.deepEqual(actions,['continued','image/gif','denied','application/javascript'])
  assert.deepEqual(counts,{allowedFirstParty:1,mockedScript:1,mockedPixel:1,denied:1,deniedResources:['px.a8.net document GET'],externalRequestsAllowed:0})
})
