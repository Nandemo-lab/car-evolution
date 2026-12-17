// Browser gate for local packaged CarVista; never allow third-party requests.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=process.env.CARVISTA_TEST_ORIGIN||'http://127.0.0.1:4182'
if(!/^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(origin)) throw Error('Local origin required')
const browser=await chromium.launch({headless:true,...(process.env.CARVISTA_CHROMIUM_PATH?{executablePath:process.env.CARVISTA_CHROMIUM_PATH}: {})})
const path='/car-loan-three-five-ten-year-ownership.html'
const checked=[]
let externalRequestsBlocked=0
try {
  for(const width of [375,390,430,1440]){
    const page=await browser.newPage({viewport:{width,height:900}})
    await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/')) return r.continue(); externalRequestsBlocked++; return r.abort()})
    await page.addInitScript(()=>{window.__loanQA=[];window.addEventListener('carvista:analytics',e=>{if(e.detail.name==='use_loan_comparison') window.__loanQA.push(e.detail.parameters)})})
    await page.goto(origin+path)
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
    await page.close()
  }
  console.log(JSON.stringify({checked,externalRequestsAllowed:0,externalRequestsBlocked,realAdClicks:0}))
} finally {await browser.close()}
