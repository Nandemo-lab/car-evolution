import test from 'node:test'
import assert from 'node:assert/strict'
import {qaRequestAction,expectedManagedPlacement,installMobileQaNetworkGuard,isExpectedMockIntegrityError,validateProductionAffiliatePin} from '../scripts/mobile-qa-request-policy.mjs'
const origin='https://carvista.jp'
test('browser gate allows only first-party read-only traffic and mocks exact pixels locally',()=>{
  assert.equal(qaRequestAction(origin,origin+'/page.html','GET','document'),'allow')
  assert.equal(qaRequestAction(origin,origin+'/collect','POST','xhr'),'deny')
  assert.equal(qaRequestAction(origin,'https://px.a8.net/svt/ejp','GET','document'),'deny')
  assert.equal(qaRequestAction(origin,'https://www10.a8.net/0.gif?sample=none','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www19.a8.net/0.gif','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www15.a8.net/0.gif','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www12.a8.net/0.gif','GET','image'),'mock-pixel')
  assert.equal(qaRequestAction(origin,'https://www15.a8.net/0.gif','POST','image'),'deny')
  assert.equal(qaRequestAction(origin,'https://www15.a8.net/other','GET','image'),'deny')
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
  const counts=await installMobileQaNetworkGuard({routeWebSocket:async()=>{},route:async(pattern,callback)=>{assert.equal(pattern,'**/*');handler=callback}},origin)
  const actions=[]
  const req=(url,method,type)=>handler({request:()=>({url:()=>url,method:()=>method,resourceType:()=>type}),fetch:async opts=>{assert.equal(opts.maxRedirects,0);return {status:()=>200,headers:()=>({}),dispose:async()=>{}}},fulfill:opts=>{actions.push(opts.response?'first-party-fulfilled':opts.contentType)},abort:()=>{actions.push('denied')}})
  await req(origin+'/cars/voxy.html','GET','document')
  await req('https://www19.a8.net/0.gif','GET','image')
  await req('https://px.a8.net/svt/ejp','GET','document')
  await req('https://www.googletagmanager.com/gtag/js','GET','script')
  assert.deepEqual(actions,['first-party-fulfilled','image/gif','denied','application/javascript'])
  assert.deepEqual(counts,{allowedFirstParty:1,mockedScript:1,mockedPixel:1,denied:1,deniedResources:['px.a8.net document GET'],mockIntegrityErrors:0,externalRequestsAllowed:0})
})

test('only the exact deliberate mock SRI error is classified separately',()=>{
  const url='https://static.cloudflareinsights.com/beacon.min.js/v123'
  const digest='z4PhNX7vuL3xVChQ1m2AB9Yg5AULVxXcg/SpIdNs6c5H0NE8XYXysP+DGNKHfuwvY7kxvUdBeoGlODJ6+SfaPg=='
  const error="Failed to find a valid digest in the 'integrity' attribute for resource '"+url+"' with computed SHA-512 integrity '"+digest+"'. The resource has been blocked."
  assert.equal(isExpectedMockIntegrityError(error,{mockedScript:1}),true)
  assert.equal(isExpectedMockIntegrityError(error,{mockedScript:0}),false)
  assert.equal(isExpectedMockIntegrityError(error.replace(digest,'real-mismatch'),{mockedScript:1}),false)
  assert.equal(isExpectedMockIntegrityError(error.replace(url,'https://carvista.jp/assets/main.js'),{mockedScript:1}),false)
  assert.equal(isExpectedMockIntegrityError('Failed to load resource: net::ERR_BLOCKED_BY_CLIENT.Inspector',{mockedScript:1}),false)
})


test('new production pin monitors separate insurance scope and independent expiration',()=>{
 const valuation=Array.from({length:12},(_,i)=>'/v'+i+'.html'),purchase=Array.from({length:48},(_,i)=>'/p'+i+'.html')
 const pin={managedAffiliate:true,approvedValuationPaths:valuation,approvedPurchasePaths:purchase,approvedInsurancePaths:['/a.html','/b.html','/c.html'],totalSlots:63,managedReviewBy:'2026-12-30T23:09:00Z',insuranceReviewBy:'2026-12-31T00:00:00Z'}
 assert.equal(validateProductionAffiliatePin(pin),pin)
 const legacy=new Set([valuation[0]]),between=Date.parse('2026-12-30T23:30:00Z')
 assert.equal(expectedManagedPlacement('/a.html',pin,legacy,between),'insuranceQuote')
 assert.equal(expectedManagedPlacement(purchase[0],pin,legacy,between),null)
 assert.equal(expectedManagedPlacement('/a.html',pin,legacy,Date.parse(pin.insuranceReviewBy)),null)
 assert.throws(()=>validateProductionAffiliatePin({...pin,totalSlots:60}),/scope/)
 assert.throws(()=>validateProductionAffiliatePin({...pin,approvedInsurancePaths:[purchase[0],'/b.html','/c.html']}),/scope/)
 assert.throws(()=>expectedManagedPlacement('/a.html',{...pin,insuranceReviewBy:null},legacy,between),/Insurance review deadline/)
})
