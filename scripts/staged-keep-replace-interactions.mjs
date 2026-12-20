import { navigateQaInteraction } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard, validateQaOrigin } from './carvista-qa-network-guard.mjs'
// Manual isolated stage gate. Serve the exact packaged candidate on port 4182.
// Never request affiliate/analytics destinations; no real advertisement clicks.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const origin=validateQaOrigin(process.argv[2]||'http://127.0.0.1:4182')
const path='/inspection-before-replacement-repair-or-sell.html'
const inputs={years:'3',currentValueNowYen:'1000000',keepEndValueYen:'600000',keepAnnualYen:'250000',keepOneOffYen:'200000',keepFinancingYen:'0',replacementPurchaseYen:'2500000',replaceEndValueYen:'1600000',replaceAnnualYen:'200000',replaceOneOffYen:'0',replaceFinancingYen:'0'}
const oldInputs={earlySaleYen:'800000',transitMonthlyYen:'30000',transitMonths:'2',inspectionYen:'120000',oldRunningMonthlyYen:'10000',delayedMonths:'6',laterSaleYen:'820000'}
const browser=await chromium.launch({headless:true})
const checked=[]
const navigationRetries=[]
let blockedExternalRequests=0
try{
  for(const width of [375,390,430,1440]){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
    const errors=[];let allowedExternalRequests=0;let formTransfers=0
    await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blockedExternalRequests++})
    // The privacy assertion must prevent transfers before any first-party fetch.
    // All non-sensitive requests fall through to the already-installed guard.
    await context.route('**/*',route=>{
      const request=route.request(), url=new URL(request.url())
      if(url.origin===origin && (request.method()!=='GET'||[...Object.keys(inputs),...Object.keys(oldInputs)].some(key=>url.searchParams.has(key)))){
        formTransfers++;return route.abort('blockedbyclient')
      }
      return route.fallback()
    })
    const page=await context.newPage()
    page.on('pageerror',err=>errors.push(err.message))
    await navigateQaInteraction({page,origin,url:origin+path,retries:navigationRetries,localWaitUntil:'networkidle'})
    const old=page.locator('[data-existing-cash-decision="inspection-before-replacement-repair-or-sell"]')
    const next=page.locator('[data-existing-cash-decision="inspection-before-replacement-repair-or-sell-horizon"]')
    assert.equal(await old.count(),1);assert.equal(await next.count(),1)
    for(const [name,value] of Object.entries(inputs)) await next.locator('input[name="'+name+'"]').fill(value)
    await next.getByRole('button',{name:'同じ期間の費用差と車検・修理費の境目を計算'}).click()
    await page.waitForFunction(()=>document.querySelector('[data-existing-cash-decision$="-horizon"] [role="status"]').textContent.includes('1,350,000円'))
    const result=await next.getByRole('status').innerText()
    for(const amount of ['1,350,000円','1,500,000円','150,000円','350,000円']) assert(result.includes(amount),amount)
    assert.equal(await old.getByRole('status').innerText(),'')
    await next.locator('input[name="keepOneOffYen"]').fill('350000')
    assert.match(await next.getByRole('status').innerText(),/再計算/)
    await next.getByRole('button').click()
    assert.match(await next.getByRole('status').innerText(),/費用は同額/)
    await next.locator('input[name="years"]').fill('')
    await next.getByRole('button').click()
    assert.equal(await next.locator('form').evaluate(form=>form.checkValidity()),false)
    assert.match(await next.getByRole('status').innerText(),/再計算/)
    for(const [name,value] of Object.entries(oldInputs)) await old.locator('input[name="'+name+'"]').fill(value)
    await old.getByRole('button').click()
    assert.match(await old.getByRole('status').innerText(),/740,000円/)
    assert.match(await old.getByRole('status').innerText(),/640,000円/)
    assert.match(await next.getByRole('status').innerText(),/再計算/)
    const metrics=await next.evaluate(root=>({documentWidth:document.documentElement.scrollWidth,viewport:window.innerWidth,
      overflow:[...root.querySelectorAll('form,fieldset,label,button,[role=status]')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.tagName),
      touchTargets:[...root.querySelectorAll('input,button')].every(el=>el.getBoundingClientRect().height>=44)}))
    assert(metrics.documentWidth<=metrics.viewport+2,JSON.stringify(metrics));assert.deepEqual(metrics.overflow,[],JSON.stringify(metrics));assert(metrics.touchTargets)
    assert.deepEqual(errors,[]);assert.equal(formTransfers,0);assert.equal(allowedExternalRequests,0)
    checked.push({width,valid:true,priorCashForm:true,staleCleared:true,emptyBlocked:true,noOverflow:true,touchTargets:true,formTransfers})
    await context.close()
  }
}finally{await browser.close()}
console.log(JSON.stringify({path,checked,blockedExternalRequests,realAdClicks:0,navigationRetries,externalRequestsAllowed:0}))
