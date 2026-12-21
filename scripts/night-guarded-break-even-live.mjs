import { installQaNetworkGuard, validateQaOrigin } from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=new URL(process.env.MOBILE_QA_ORIGIN || 'http://127.0.0.1:4173')
if (origin.pathname!=='/' || origin.username || origin.password || origin.search || origin.hash) throw Error('Exact QA origin only')
validateQaOrigin(origin.origin)
const browser=await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH}: {})})
const quotes=['trade-in-vs-separate-sale','voxy-80-used-check','n-box-jf1-used-check']
const routes=['tanto-l375s-vs-la600s','solio-ma36s-vs-ma37s','alphard-20-vs-30','harrier-30-vs-60','noah-70-vs-80','n-box-jf1-vs-jf3']
const results=[]
const slugs=process.argv.includes("--parking-only")?["parking-clearance"]:[...quotes,...routes,"parking-clearance"]
try {
 for(const slug of slugs) for(const width of [375,390,430,1440]){
  const context=await browser.newContext({viewport:{width,height:900},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block'})
  await installQaNetworkGuard(context,origin.origin)
  try {
   const page=await context.newPage(), errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const path='/'+slug+'.html'
   assert.equal((await page.goto(origin.origin+path,{waitUntil:'domcontentloaded'})).status(),200)
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://carvista.jp'+path)
   if(slug==='parking-clearance'){
    const form=page.locator('#parking-clearance-form')
    for(const [name,val] of Object.entries({carLength:'4695',carWidth:'1730',carHeight:'1895',spaceLength:'5000',spaceWidth:'2500',limitHeight:'2000',sideMargin:'300',preferredSideMargin:'600',oppositeSideMargin:'150'}))await form.locator('[name='+name+']').fill(val)
    await form.locator('button[type=submit]').click()
    const result=page.locator('#parking-clearance-result')
    await result.filter({hasText:'2,480 mm'}).waitFor()
    assert.match(await result.innerText(),/幅の計算上は両方/)
    assert.match(await result.innerText(),/620 mm/)
    assert.match(await result.innerText(),/170 mm/)
    await form.locator('[name=spaceWidth]').fill('2479')
    assert.match(await result.innerText(),/確認し直して/)
    await form.locator('button[type=submit]').click()
    assert.match(await result.innerText(),/幅が不足/)
    await form.locator('[name=oppositeSideMargin]').fill('')
    await form.locator('button[type=submit]').click()
    assert.match(await result.innerText(),/左右両方を入力/)
    await form.locator('[name=preferredSideMargin]').fill('')
    await form.locator('button[type=submit]').click()
    assert.doesNotMatch(await result.innerText(),/片側を広くする場合の幅だけの計算/)
    assert.match(await result.innerText(),/寸法の差/)
   } else if(quotes.includes(slug)){
    const form=page.locator('#replacement-cost-form')
    for(const [name,val] of Object.entries({purchaseWithTrade:'250',purchaseWithoutTrade:'245',tradeIn:'80',separateSale:'65'}))await form.locator('[name='+name+']').fill(val)
    const result=page.locator('#replacement-cost-result')
    await form.locator('button[type=submit]').click()
    await result.filter({hasText:'750,000円'}).waitFor()
    assert.match(await result.innerText(),/あと100,000円必要/)
    await form.locator('[name=separateSale]').fill('75')
    assert.match(await result.innerText(),/再計算/)
    await form.locator('button[type=submit]').click()
    assert.match(await result.innerText(),/見積は同額になる分岐点/)
    await form.locator('[name=separateSale]').fill('75.0001')
    await form.locator('button[type=submit]').click()
    assert.match(await result.innerText(),/分岐額より1円上/)
   } else {
    const section=page.getByRole('region',{name:'購入判断の次のステップ'})
    const links=section.getByRole('link')
    assert.equal(await links.count(),2)
    for(const link of await links.all()){
     assert.ok(await link.isVisible())
     const href=await link.getAttribute('href')
     assert.match(href,/^\/[a-z0-9-]+\.html$/)
     assert.equal((await context.request.get(origin.origin+href,{maxRedirects:0})).status(),200)
    }
   }
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
   assert.ok(overflow<=1,'horizontal overflow '+overflow)
   assert.deepEqual(errors,[])
   results.push({slug,width,passed:true})
  }catch(err){results.push({slug,width,passed:false,error:String(err).slice(0,320)})}
  finally{await closeGuardedContext(context)}
 }
}finally{await closeGuardedBrowser(browser)}
console.log(JSON.stringify({results},null,2))
if(results.some(x=>!x.passed))process.exitCode=1

