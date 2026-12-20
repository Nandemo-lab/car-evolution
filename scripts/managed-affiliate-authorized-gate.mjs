import { openGuardedManagedPage } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { managedCampaigns, selectManagedAffiliate } from '../src/managed-affiliate.js'
import { approvedValuationPages } from '../src/affiliate.js'

// Read-only local/staged or live DOM audit. Block every third-party request,
// including the pixels and analytics; never activate an advertiser link.
const origin=process.argv[2]||'http://127.0.0.1:4184'
const sitemap=await readFile((process.argv[3]||'dist')+'/sitemap.xml','utf8')
const paths=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname))
const candidates=[...new Set(Object.values(managedCampaigns).flatMap(c=>c.scope?.paths??[]))]
const offers=candidates.map(path=>selectManagedAffiliate(path,{pageKind:'guide'}))
// The protected stage/production workflow provides the reviewed exact count.
const expectedStock=Number(process.argv[4]??managedCampaigns.usedCarSearch.scope.paths.length)
const expectedInsurance=Number(process.argv[5]??0)
const expectedInspection=Number(process.argv[6]??0)
assert.ok(Number.isSafeInteger(expectedInspection)&&expectedInspection>=0,'reviewed inspection count')
assert.equal(managedCampaigns.inspectionQuote?.scope.paths.length??0,expectedInspection,'reviewed inspection scope')
assert.equal(offers.filter(o=>o?.key==='inspectionQuote').length,expectedInspection,'authorized inspection guides')
assert.ok(Number.isSafeInteger(expectedInsurance)&&expectedInsurance>=0,'reviewed insurance count')
assert.equal(managedCampaigns.insuranceQuote?.scope.paths.length??0,expectedInsurance,'reviewed insurance scope')
assert.equal(offers.filter(o=>o?.key==='insuranceQuote').length,expectedInsurance,'authorized insurance guides')
assert.ok(Number.isSafeInteger(expectedStock)&&expectedStock>0,'reviewed stock count')
assert.equal(managedCampaigns.usedCarSearch.scope.paths.length,expectedStock,'reviewed stock scope')
assert.equal(offers.filter(o=>o?.key==='usedCarSearch').length,expectedStock,'authorized stock guides')
assert.equal(offers.filter(o=>o?.key==='valuation').length,6,'authorized nonoverlap sale guides')
assert.ok(candidates.every(path=>paths.has(path)),'all authorized paths are in this package')
const browser=await chromium.launch({headless:true})
let mobile=0,blocked=0
const navigationRetries=[]
try{
  for(const width of [375,390,430]){
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width,height:844}})
    await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
    let page=await context.newPage()
    for(const offer of offers){
      assert.ok(offer)
      const opened=await openGuardedManagedPage({origin,path:offer.pagePath,width,page,context,retries:navigationRetries});page=opened.page;const response=opened.response
      assert.equal(response?.status(),200,offer.pagePath)
      try {
        await page.waitForFunction(live=>document.querySelectorAll('[data-managed-program]').length===1&&(!live||(window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded')),origin==='https://carvista.jp',{timeout:10000})
      } catch (error) {
        const diagnostic=await page.evaluate(()=>({markers:document.querySelectorAll('[data-managed-affiliate-root]').length,slots:document.querySelectorAll('[data-managed-program]').length,unbundledSource:[...document.scripts].some(s=>s.getAttribute('src')?.startsWith('/src/'))}))
        throw new Error('Managed advertisement failed to mount on '+offer.pagePath+' at '+width+'px: '+JSON.stringify(diagnostic),{cause:error})
      }
      const state=await page.evaluate(()=>{
        const notice=document.querySelector('[data-affiliate-page-disclosure]')
        const ad=document.querySelector('[data-managed-program]')
        const link=ad.querySelector('a[href]')
        const disclosure=ad.previousElementSibling
        const events=[]
        window.addEventListener('carvista:analytics',event=>events.push(event.detail))
        link.addEventListener('click',event=>event.preventDefault(),{capture:true})
        link.click() // preventDefault plus network interception: no real click.
        return {notice:notice?.innerText,noticeY:notice?.getBoundingClientRect().top,count:document.querySelectorAll('[data-managed-program]').length,
          label:disclosure?.innerText,href:link.href,pixel:ad.querySelector('img[src]').src,
          program:ad.dataset.managedProgram,event:events[0],height:link.getBoundingClientRect().height,
          overflow:document.documentElement.scrollWidth>innerWidth+1,canonical:document.querySelector('link[rel=canonical]')?.href}
      })
      assert.ok(state.notice?.includes('PR・広告')&&state.noticeY>=0&&state.noticeY<844,offer.pagePath)
      assert.ok(state.label?.includes('PR・広告'),offer.pagePath)
      assert.equal(state.count,1); assert.equal(state.program,offer.key)
      assert.equal(state.href,offer.urls.link); assert.equal(state.pixel,offer.urls.pixel)
      assert.equal(state.event?.name,offer.spec.event)
      assert.equal(state.event?.parameters?.page_path,offer.pagePath)
      assert.equal(state.event?.parameters?.placement_slot,'guide-decision')
      assert.doesNotMatch(JSON.stringify(state.event),/a8mat|https:\/\//)
      assert.ok(state.height>=44);assert.equal(state.overflow,false,offer.pagePath)
      assert.equal(state.canonical,'https://carvista.jp'+offer.pagePath)
      mobile++
    }
    for(const path of approvedValuationPages()){
      const opened=await openGuardedManagedPage({origin,path,width,page,context,retries:navigationRetries});page=opened.page;const response=opened.response
      if(origin==='https://carvista.jp')await page.waitForFunction(()=>Boolean(document.querySelector('[data-affiliate-page-disclosure]'))&&window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded',null,{timeout:10000})
      assert.equal(response?.status(),200,path)
      const state=await page.evaluate(()=>({notice:document.querySelector('[data-affiliate-page-disclosure]')?.innerText,y:document.querySelector('[data-affiliate-page-disclosure]')?.getBoundingClientRect().top,
        managed:document.querySelectorAll('[data-managed-program]').length,overflow:document.documentElement.scrollWidth>innerWidth+1}))
      assert.ok(state.notice?.includes('PR・広告')&&state.y>=0&&state.y<844,path)
      assert.equal(state.managed,0);assert.equal(state.overflow,false,path)
      mobile++
    }
    await context.close()
  }
  console.log(JSON.stringify({authorizedStockPages:offers.filter(o=>o?.key==='usedCarSearch').length,authorizedAdditionalValuationPages:offers.filter(o=>o?.key==='valuation').length,authorizedInsurancePages:offers.filter(o=>o?.key==='insuranceQuote').length,authorizedInspectionPages:offers.filter(o=>o?.key==='inspectionQuote').length,legacyValuationPages:approvedValuationPages().length,mobileConditions:mobile,blockedExternalRequests:blocked,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0,navigationRetries}))
}finally{await browser.close()}
