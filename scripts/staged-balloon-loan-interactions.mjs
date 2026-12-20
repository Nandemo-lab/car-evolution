import { navigateQaInteraction } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard, validateQaOrigin } from './carvista-qa-network-guard.mjs'
// Browser gate for local packaged CarVista; never allow third-party requests.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=validateQaOrigin(process.argv[2]||process.env.CARVISTA_TEST_ORIGIN||'http://127.0.0.1:4182')
const browser=await chromium.launch({headless:true,...(process.env.CARVISTA_CHROMIUM_PATH?{executablePath:process.env.CARVISTA_CHROMIUM_PATH}: {})})
const path='/car-loan-three-five-ten-year-ownership.html'
const leasePath='/car-tax-insurance-maintenance-budget.html'
const checked=[]
const navigationRetries=[]
let externalRequestsBlocked=0
try {
  for(const width of [375,390,430,1440]){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
    await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')externalRequestsBlocked++})
    const page=await context.newPage()

    await page.addInitScript(()=>{window.__loanQA=[];window.addEventListener('carvista:analytics',e=>{if(['use_loan_comparison','use_lease_ownership_comparison'].includes(e.detail.name)) window.__loanQA.push(e.detail.parameters)})})
    await navigateQaInteraction({page,origin,url:origin+path,retries:navigationRetries})
    const form=page.locator('[data-balloon-loan-form]'), result=page.locator('[data-balloon-loan-result]')
    const button=form.getByRole('button',{name:'同じ期間の支出と最終回を比較する'})
    assert.equal(await form.count(),1)
    assert.equal(await form.evaluate(e=>e.checkValidity()),false)
    const params={price:3500000,down:500000,months:60,ordinaryRate:0,balloonRate:0,balloon:1200000,ordinaryFees:10000,balloonFees:20000,salePrice:1300000,returnSettlement:50000}
    for (const [key,value] of Object.entries(params)) await form.locator('[name='+key+']').fill(String(value))
    await button.click()
    await page.waitForFunction(()=>document.querySelector('[data-balloon-loan-result]').textContent.includes('2,370,000円'))
    let value=await result.innerText()
    for(const str of ['3,000,000円','50,000円','2,210,000円','30,508円','1,200,000円','3,520,000円','2,220,000円','2,370,000円','売却収入なし']) assert.ok(value.includes(str),str)
    assert.deepEqual(await page.evaluate(()=>window.__loanQA),[{page_path:path,calculation_scope:'ordinary-balloon'}])
    await form.locator('[name=balloon]').fill('3000000')
    assert.match(await result.innerText(),/条件を変更/)
    await button.click()
    await page.waitForFunction(()=>document.querySelector('[data-balloon-loan-result]').textContent.includes('残価は借入元金より小さく'))
    assert.equal((await page.evaluate(()=>window.__loanQA)).length,1)
    await form.locator('[name=balloon]').fill('1200000')
    await form.locator('[name=salePrice]').fill('')
    assert.equal(await form.evaluate(e=>e.checkValidity()),false)
    assert.equal((await page.evaluate(()=>window.__loanQA)).length,1)
    for(const element of [form,result]) {
      const bounds=await element.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
      assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify(bounds))
    }
    checked.push({path,width,validCalculation:true,returnVsSale:true,invalidBalloonRejected:true,missingInputRejected:true,privateInputsExcludedFromEvent:true,noOverflow:true})
    await navigateQaInteraction({page,origin,url:origin+leasePath,retries:navigationRetries})
    const leaseForm=page.locator('[data-lease-ownership-form]')
    const leaseResult=page.locator('[data-lease-ownership-result]')
    const leaseButton=leaseForm.getByRole('button',{name:'満了までの負担と走行距離を比較'})
    assert.equal(await leaseForm.count(),1)
    assert.equal(await leaseForm.evaluate(el=>el.checkValidity()),false)
    for(const [key,value] of Object.entries({months:60,purchaseOutflow:3200000,purchaseSeparateCosts:500000,resaleYen:1400000,leaseUpfront:100000,leaseMonthly:40000,leaseBonusTotal:200000,leaseSeparateCosts:120000,leaseReturnSettlement:80000,annualKm:12000,leaseTotalKmLimit:50000})) await leaseForm.locator('[name='+key+']').fill(String(value))
    await leaseButton.click()
    await page.waitForFunction(()=>document.querySelector('[data-lease-ownership-result]').textContent.includes('10,000km超過'))
    const leaseText=await leaseResult.innerText()
    for(const str of ['3,700,000円','2,300,000円','2,700,000円','2,900,000円','600,000円','60,000km']) assert.ok(leaseText.includes(str),str)
    await leaseForm.locator('[name=leaseTotalKmLimit]').fill('')
    await leaseButton.click()
    await page.waitForFunction(()=>document.querySelector('[data-lease-ownership-result]').textContent.includes('上限は未入力'))
    assert.deepEqual(await page.evaluate(()=>window.__loanQA),[{page_path:leasePath,calculation_scope:'same-term-return'},{page_path:leasePath,calculation_scope:'same-term-return'}])
    await leaseForm.locator('[name=leaseReturnSettlement]').fill('')
    assert.equal(await leaseForm.evaluate(el=>el.checkValidity()),false)
    for(const element of [leaseForm,leaseResult]){
      const bounds=await element.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
      assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify(bounds))
    }
    checked.push({path:leasePath,width,leaseCompare:true,excessKm:true,unknownLimit:true,missingInputRejected:true,privateInputsExcludedFromEvent:true,noOverflow:true})
    await context.close()
  }
  console.log(JSON.stringify({checked,externalRequestsAllowed:0,externalRequestsBlocked,realAdClicks:0,navigationRetries}))
} finally {await browser.close()}
