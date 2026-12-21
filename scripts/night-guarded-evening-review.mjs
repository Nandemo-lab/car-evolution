import { installQaNetworkGuard } from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=process.argv[2]
assert(origin==='https://carvista.jp'||/^http:\/\/127\.0\.0\.1:\d+$/.test(origin),'exact origin only')
const pages=[
 {path:'/noah-80-vs-90.html',text:['140万円対220万円で差80万円','売却入金が納車後'],links:[]},
 {path:'/tanto-la600s-zenki-kouki.html',text:['58万円＋見積外の必要整備8万円＝66万円','64万円＋見積外の必要整備1万円＝65万円','実勢相場・故障予測ではありません'],links:['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html']},
 {path:'/cars/roomy.html',text:['117万円と116万円','実売価格ではなく判断例'],links:['/used-car-estimate-repair-warranty-total.html','/car-tax-insurance-maintenance-budget.html']},
 {path:'/cars/elgrand.html',text:['125万円で同額','実勢価格ではありません'],links:['/trade-in-vs-separate-sale.html']}
]
const browser=await chromium.launch({headless:true})
let pageChecks=0,routeChecks=0,externalBlocked=0;const failures=[]
try {
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'})
  await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')externalBlocked++})
  const page=await context.newPage()
  for(const row of pages){
   try{
    const go=async p=>assert.equal((await page.goto(origin+p,{waitUntil:'load',timeout:15000}))?.status(),200)
    await go(row.path)
    for(const phrase of row.text)assert((await page.locator('body').innerText()).includes(phrase),row.path+' missing '+phrase)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow')
    const canonical=await page.locator('link[rel=canonical]').getAttribute('href')
    assert.equal(canonical,'https://carvista.jp'+row.path)
    pageChecks++
    for(const dest of row.links){
     await go(row.path)
     const index=await page.evaluate(dest=>[...document.querySelectorAll('a[href]')].findIndex(a=>new URL(a.href).origin===location.origin&&new URL(a.href).pathname===dest&&a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'),dest)
     assert(index>=0,'missing visible internal link '+dest)
     // Internal editorial navigation only. No clicks on ad links, no third-party network.
     const [response]=await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded',timeout:15000}),page.locator('a[href]').nth(index).click({timeout:4000})])
     assert.equal(response?.status(),200);assert.equal(new URL(page.url()).pathname,dest);assert.equal(new URL(page.url()).origin,origin)
     routeChecks++
    }
   }catch(e){failures.push({path:row.path,width,error:String(e.message).slice(0,250)})}
  }
  await closeGuardedContext(context)
 }
}finally{await closeGuardedBrowser(browser)}
console.log(JSON.stringify({origin,pageChecks,routeChecks,externalBlocked,externalAllowed:0,realAdClicks:0,realImpressions:0,failures},null,2))
assert.deepEqual([pageChecks,routeChecks,failures],[8,10,[]])

