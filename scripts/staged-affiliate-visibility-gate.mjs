import { navigateQaInteraction } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard, validateQaOrigin } from './carvista-qa-network-guard.mjs'
// Run only against a locally served packaged candidate. Never navigate or
// click the supplied advertiser link; abort analytics and all third-party requests.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const origin=validateQaOrigin(process.argv[2]||'http://127.0.0.1:4182')
const browser=await chromium.launch({headless:true})
const checked=[]
const navigationRetries=[]
let blocked=0
try {
  const cases=[
    ['/rav4-50-x-gas-ff-vs-4wd-used.html','[data-managed-program="usedCarSearch"]','view_managed_affiliate','guide-decision'],
    ['/noah-70-used-check.html','[data-managed-program="valuation"]','view_managed_affiliate','guide-decision'],
    ['/cars/noah.html','[data-referral="valuation"]','view_legacy_affiliate','car-before-back-home'],
    ['/noah-80-vs-90.html','[data-referral="valuation"]','view_legacy_affiliate','comparison-before-more']
  ]
  for(const [path,selector,eventName,slot] of cases) for(const width of [375,390,1440]) {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width,height:900}})
    await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
    const page=await context.newPage()
    await page.addInitScript(()=>{
      window.__carvistaVisibilityQA=[]
      window.addEventListener('carvista:analytics',e=>{
        window.__carvistaVisibilityQA.push(e.detail)
      })
    })
    await navigateQaInteraction({page,origin,url:origin+path,retries:navigationRetries})
    const wrapper=page.locator(selector)
    const anchor=wrapper.locator('a[href]')
    await anchor.waitFor({state:'visible'})
    assert.equal(await anchor.count(),1)
    const position=await anchor.boundingBox()
    assert.ok(position&&position.width>0&&position.height>0)
    // Only an in-viewport link is allowed to generate the local QA event.
    // If the initial layout already shows it, the pure timing tests cover
    // the no-dwell path; this gate still verifies just one event per mount.
    if(position.y>=900||position.y+position.height<=0) {
      const events=await page.evaluate(()=>window.__carvistaVisibilityQA)
      assert.equal(events.filter(e=>e.name===eventName).length,0)
    }
    await anchor.scrollIntoViewIfNeeded()
    await page.waitForFunction(name=>window.__carvistaVisibilityQA.some(e=>e.name===name),eventName)
    let events=await page.evaluate(()=>window.__carvistaVisibilityQA)
    const views=events.filter(e=>e.name===eventName)
    assert.equal(views.length,1)
    assert.deepEqual(Object.keys(views[0].parameters).sort(),['decision_context','offer','page_path','partner','placement','placement_slot'].sort())
    assert.equal(views[0].parameters.decision_context,'no_recorded_tool')
    assert.equal(views[0].parameters.page_path,path)
    assert.equal(views[0].parameters.placement_slot,slot)
    assert.doesNotMatch(JSON.stringify(views),/a8mat|https?:\/\//)
    await page.evaluate(()=>window.scrollTo(0,0))
    await anchor.scrollIntoViewIfNeeded()
    // Explicit dwell to catch accidental repeat measurement in this local test.
    await page.waitForTimeout(1200)
    events=await page.evaluate(()=>window.__carvistaVisibilityQA)
    assert.equal(events.filter(e=>e.name===eventName).length,1)
    assert.equal(events.filter(e=>['click_used_car_search','click_vehicle_valuation'].includes(e.name)).length,0)
    checked.push({path,width,eventName,slot,localDwellEvents:1,localClickEvents:0})
    await context.close()
  }
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:900}})
  await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
  const page=await context.newPage()
  await page.addInitScript(()=>{window.__carvistaVisibilityQA=[];window.addEventListener('carvista:analytics',e=>window.__carvistaVisibilityQA.push(e.detail))})
  await navigateQaInteraction({page,origin,url:origin+'/voxy-90-gas-vs-hybrid-choice.html',retries:navigationRetries})
  const form=page.locator('form[data-ownership-calculator]')
  for(const [key,value] of Object.entries({distance:14235,fuelPrice:181.5,gasTotal:3012345,hybridTotal:3354321,holdingYears:5}))await form.locator('[name='+key+']').fill(String(value))
  await form.locator('button[type=submit]').click()
  await page.waitForFunction(()=>window.__carvistaVisibilityQA.some(e=>e.name==='use_ownership_calculator'))
  await navigateQaInteraction({page,origin,url:origin+'/rav4-50-x-gas-ff-vs-4wd-used.html',retries:navigationRetries})
  await page.locator('[data-managed-program="usedCarSearch"] a[href]').scrollIntoViewIfNeeded()
  await page.waitForFunction(()=>window.__carvistaVisibilityQA.some(e=>e.name==='view_managed_affiliate'))
  const followup=await page.evaluate(()=>window.__carvistaVisibilityQA.filter(e=>e.name==='view_managed_affiliate'))
  assert.equal(followup.length,1)
  assert.equal(followup[0].parameters.decision_context,'recent_tool')
  assert.doesNotMatch(JSON.stringify(followup),/14235|181\.5|3012345|3354321/)
  assert.equal((await page.evaluate(()=>window.__carvistaVisibilityQA)).filter(e=>['click_used_car_search','click_vehicle_valuation'].includes(e.name)).length,0)
  await context.close()
  console.log(JSON.stringify({checked,decisionContextChecked:true,externalRequestsBlocked:blocked,externalRequestsAllowed:0,realAdClicks:0,navigationRetries,realAdImpressions:0}))
} finally { await browser.close() }
