import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:4391'
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('Local staged browser only')
const targets={
 '/roox-b4-vs-bb.html':['/used-car-estimate-repair-warranty-total.html','/car-tax-insurance-maintenance-budget.html'],
 '/voxy-60-vs-70.html':['/used-car-estimate-repair-warranty-total.html','/trade-in-vs-separate-sale.html']
}
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})})
let blocked=0,conditions=0,links=0
try{
 for(const width of [375,390,430,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
  await installQaNetworkGuard(ctx,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
  for(const [path,expected] of Object.entries(targets)){
   const page=await ctx.newPage()
   assert.equal((await page.goto(origin+path,{waitUntil:'domcontentloaded'})).status(),200)
   const section=page.getByRole('region',{name:'購入判断の次のステップ'})
   assert.equal(await section.count(),1)
   assert.deepEqual(await section.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected)
   assert.equal(await section.locator('img,[data-affiliate],[data-commerce-step]').count(),0)
   for(const destination of expected){
    const link=section.locator('a').filter({hasText:await section.locator('a[href="'+destination+'"]').textContent()})
    assert(await link.isVisible())
    assert.equal((await ctx.request.get(origin+destination,{maxRedirects:0})).status(),200)
    links++
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+path+' '+width)
   await page.close();conditions++
  }
  await ctx.close()
 }
 console.log(JSON.stringify({conditions,links,blockedExternalRequests:blocked,actualExternalRequestsAllowed:0,actualAdClicks:0}))
}finally{await browser.close()}
