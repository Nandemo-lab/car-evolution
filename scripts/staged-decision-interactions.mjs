// Real-browser gate for packaged CarVista only: external analytics/affiliate traffic is blocked.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin='http://127.0.0.1:4182'
const browser=await chromium.launch({headless:true})
const checked=[]
let externalRequestsBlocked=0
try{
  for (const width of [375,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:900}})
    await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/')) return r.continue(); externalRequestsBlocked++; return r.abort()})
    for(const [path,gasEconomy,hybridEconomy] of [['/voxy-90-gas-vs-hybrid-choice.html',15,23],['/sienta-10-gas-vs-hybrid-choice.html',18.3,28.2],['/stepwgn-2022-gas-vs-ehev-choice.html',13.7,19.6],['/serena-c28-gas-vs-epower-choice.html',13,19.3],['/nbox-jf5-na-vs-turbo-choice.html',21.5,20.3]]){
      await page.goto(origin+path)
      const form=page.locator('form[data-ownership-calculator]')
      const result=page.locator('[data-ownership-result]')
      assert.equal(Number(await form.locator('[name=gasEconomy]').inputValue()),gasEconomy)
      assert.equal(Number(await form.locator('[name=hybridEconomy]').inputValue()),hybridEconomy)
      for(const [key,value] of Object.entries({distance:10000,fuelPrice:180,gasTotal:3000000,hybridTotal:3350000,holdingYears:5})) await form.locator('[name='+key+']').fill(String(value))
      await form.locator('button[type=submit]').click()
      await page.waitForFunction(()=>document.querySelector('[data-ownership-result]').textContent.includes('上記は購入費と燃料費のみ'))
      const annualGas=10000*180/gasEconomy, annualHybrid=10000*180/hybridEconomy
      const currency=x=>Math.round(x).toLocaleString('ja-JP')+'円'
      assert.ok((await result.innerText()).includes(currency(annualGas)))
      assert.ok((await result.innerText()).includes(currency(annualHybrid)))
      // Open the user-visible optional costs disclosure before entering values.
      await form.locator('details > summary').click()
      await form.locator('[name=gasNonFuelAnnual]').waitFor({state:'visible'})
      for(const [key,value] of Object.entries({gasNonFuelAnnual:100000,hybridNonFuelAnnual:120000,gasResale:1500000,hybridResale:1700000})) await form.locator('[name='+key+']').fill(String(value))
      await form.locator('button[type=submit]').click()
      await page.waitForFunction(()=>document.querySelector('[data-ownership-result]').textContent.includes('実質負担額'))
      assert.ok((await result.innerText()).includes(currency(3000000+5*(annualGas+100000)-1500000)))
      assert.ok((await result.innerText()).includes(currency(3350000+5*(annualHybrid+120000)-1700000)))
      await form.locator('[name=gasEconomy]').fill('0')
      assert.equal(await form.evaluate(el=>el.checkValidity()),false)
      const bounds=await form.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
      assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify(bounds))
      checked.push({path,width,ownership:true,invalidInputRejected:true})
    }
    await page.goto(origin+'/freed-2024-seats-used-check.html')
    const root=page.locator('#freed-family-decision')
    const submit=root.getByRole('button',{name:'候補を絞る'})
    await submit.click()
    await page.waitForFunction(()=>document.querySelector('[data-freed-status]').textContent.includes('入力してください'))
    for(const [key,value] of Object.entries({people:5,length:4500,width:1700,height:1770})) await root.locator('[name='+key+']').fill(String(value))
    await submit.click()
    assert.equal(await root.locator('.freed-choice-card').count(),3)
    assert.match(await root.locator('[data-freed-results]').innerText(),/全幅 \+5 mm/)
    await root.locator('[name=people]').fill('7')
    await root.locator('[name=drive]').selectOption('4WD')
    await submit.click()
    assert.equal(await root.locator('.freed-choice-card').count(),0)
    assert.match(await root.locator('[data-freed-status]').innerText(),/候補がありません/)
    const bounds=await root.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
    assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify(bounds))
    checked.push({path:'/freed-2024-seats-used-check.html',width,conditions:true,invalidInputRejected:true})
    await page.close()
  }
  console.log(JSON.stringify({checked,externalRequestsAllowed:0,externalRequestsBlocked,realAdClicks:0}))
} finally {await browser.close()}
