// Isolated real-browser gate for the actual saved top-entry review.
// Exact live or loopback origin only, using the common redirect-safe guard. No real ad clicks.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {installQaNetworkGuard,validateQaOrigin} from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
const origin=process.argv[2]||'http://127.0.0.1:4183'
validateQaOrigin(origin)
const data=JSON.parse(await readFile(new URL('../docs/operations/affiliate-top-entry-review-20261220.json',import.meta.url),'utf8'))
const rows=data.rows.filter(r=>r.action!=='observe-existing-placement')
assert.equal(rows.length,25);assert.equal(rows.filter(r=>r.placementDecision?.type==='internal-link-only').length,23)
const failures=[],widths=[375,390,430,1440],browser=await chromium.launch({headless:true})
let checked=0,blocked=0,routeChecks=0,cashChecks=0
try{
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'})
  await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
  const page=await context.newPage()
  for(const row of rows){
   try{
    const res=await page.goto(origin+row.path,{waitUntil:'load',timeout:20000})
    assert.equal(res?.status(),200)
    await page.waitForFunction(()=>window.__carvistaStageGuardReady===true,null,{timeout:10000})
    const state=await page.evaluate(({origin,targets})=>{
      const links=[...document.querySelectorAll('a[href]')]
      const visible=anchor=>anchor.getClientRects().length>0&&getComputedStyle(anchor).visibility!=='hidden'&&getComputedStyle(anchor).display!=='none'
      return {canonical:document.querySelector('link[rel=canonical]')?.href,
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        directAd:document.querySelectorAll('[data-managed-program],[data-referral],a[href*="px.a8.net"],img[src*=".a8.net"]').length,
        routes:targets.map(path=>({path,visible:links.some(a=>{const u=new URL(a.href);return [origin,'https://carvista.jp'].includes(u.origin)&&u.pathname===path&&visible(a)})}))}
    },{origin,targets:row.routes.map(r=>r.to)})
    assert.equal(state.canonical,new URL(row.path,'https://carvista.jp').href)
    assert.equal(state.overflow,false,'horizontal overflow')
    assert.equal(state.directAd,0,'unexpected ad material on unplaced page')
    assert.equal(state.routes.filter(r=>!r.visible).map(r=>r.path).join(','),'','reviewed routes missing or not rendered')
    routeChecks+=state.routes.length
    checked++
   }catch(error){failures.push({path:row.path,width,error:String(error.message).slice(0,250)})}
  }
  try{
   await page.goto(origin+'/second-car-household-first-year-overlapping-cost.html',{waitUntil:'load'})
   const root=page.locator('[data-existing-cash-decision="second-car-household-first-year-overlapping-cost"]')
   const fields={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'550000',newRunningMonthlyYen:'8000',newInitialCashYen:'120000',saleReceiptAfterMonths:'6',availableCarCashYen:'300000',monthlyCarCashInflowYen:'40000'}
   for(const [name,value] of Object.entries(fields))await root.locator('input[name="'+name+'"]').fill(value)
   await root.locator('button[type=submit]').click()
   const result=await root.innerText()
   assert.match(result,/残す案 4か月目から不足（最大 220,000円、12か月目）/)
   assert.match(result,/売る案 4か月目から不足（最大 60,000円、4か月目）/)
   assert.match(result,/売る案 残り 546,000円/)
   assert.equal(await root.locator('[data-cash-calendar-rows] tr').count(),13)
   await root.locator('input[name=saleReceiptAfterMonths]').fill('13')
   assert.match(await root.innerText(),/再計算/)
   await root.locator('button[type=submit]').click()
   assert.match(await root.innerText(),/初年度に入らない売却代金 550,000円/)
   cashChecks++
  }catch(error){failures.push({path:'/second-car-household-first-year-overlapping-cost.html',width,error:String(error.message).slice(0,250)})}
  await closeGuardedContext(context)
 }
}finally{await closeGuardedBrowser(browser)}
console.log(JSON.stringify({checked,expected:rows.length*widths.length,routeChecks,cashChecks,expectedCashChecks:widths.length,externalRequestsAllowed:0,externalRequestsBlocked:blocked,realAdClicks:0,failureCount:failures.length,failures}))
if(failures.length)process.exitCode=1

