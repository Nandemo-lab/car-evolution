// Exact protected local/live origin; third-party requests remain blocked.
// Tests only page and links, never follows advertiser links or transmits inputs.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {installQaNetworkGuard,validateQaOrigin} from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
const origin=process.argv[2]
validateQaOrigin(origin)
const pages=[
  {path:'/cars/sienta.html',links:['/sienta-2025-z-efour-five-vs-seven-cargo.html','/sienta-10-gas-vs-hybrid-choice.html'],term:/5人・7人と動力方式を選ぶ順番/},
  {path:'/cars/vezel.html',links:['/vezel-rv-2021-ehev-x-ff-vs-4wd.html','/vezel-2026-ehev-x-vs-z-grade.html'],term:/22万円差/}
]
const browser=await chromium.launch({headless:true})
const checked=[]
try {
  for(const item of pages)for(const width of [390,1440]){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
    try{
      await installQaNetworkGuard(context,origin)
      const page=await context.newPage()
      assert.equal((await page.goto(origin+item.path,{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
      await page.waitForFunction(()=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded',null,{timeout:10000})
      for(const href of item.links)assert(await page.locator((item.path==='/cars/sienta.html'?'[data-quick-guide-link]':'a')+'[href="'+href+'"]').first().isVisible(),href)
      const state=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,canonical:document.querySelector('link[rel=canonical]')?.href,text:document.body.innerText}))
      assert.equal(state.canonical,'https://carvista.jp'+item.path)
      assert(state.width<=state.viewport+2)
      assert.match(state.text,item.term)
      checked.push({path:item.path,width,links:item.links.length,noOverflow:true})
    }finally{await closeGuardedContext(context)}
  }
}finally{await closeGuardedBrowser(browser)}
console.log(JSON.stringify({checked,externalRequestsAllowed:0,realAdClicks:0}))

