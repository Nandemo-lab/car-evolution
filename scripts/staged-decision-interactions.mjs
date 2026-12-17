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
    await page.addInitScript(()=>{window.__ownershipQA=[];window.addEventListener('carvista:analytics',e=>{if(e.detail.name==='use_ownership_calculator') window.__ownershipQA.push(e.detail.parameters)})})
    for(const [path,gasEconomy,hybridEconomy,hub] of [['/voxy-90-gas-vs-hybrid-choice.html',15,23,'voxy'],['/sienta-10-gas-vs-hybrid-choice.html',18.3,28.2,'sienta'],['/stepwgn-2022-gas-vs-ehev-choice.html',13.7,19.6,'stepwgn'],['/serena-c28-gas-vs-epower-choice.html',13,19.3,'serena'],['/nbox-jf5-na-vs-turbo-choice.html',21.5,20.3,'n-box'],['/freed-2024-gas-vs-ehev-choice.html',16.5,25.6,'freed'],['/yaris-2020-gas-vs-hybrid-choice.html',21.4,35.8,'yaris'],['/corolla-cross-2025-z-vs-gr-sport.html',26.4,23.3,'corolla-cross'],['/aqua-2021-ff-vs-efour-choice.html',33.6,30,'aqua']]){
      await page.goto(origin+'/cars/'+hub+'.html')
      const decisionLink=hub==='corolla-cross' ? page.locator('section[aria-label="カローラクロスの購入費と維持費"] a[href="'+path+'"]') : hub==='aqua' ? page.locator('section[aria-label="アクアの中古購入で確認する項目"] a[href="'+path+'"]') : page.locator('section[aria-label="購入費・維持費の比較"] a')
      assert.equal(await decisionLink.count(),1)
      assert.equal(await decisionLink.getAttribute('href'),path)
      assert.equal(await decisionLink.isVisible(),true)
      await decisionLink.click()
      await page.waitForURL(origin+path)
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
      const fixedGap=3350000-3000000+5*(120000-100000)-(1700000-1500000)
      const savingPerKm=180*(1/gasEconomy-1/hybridEconomy)
      const text=await result.innerText()
      if(savingPerKm>0) {
        const threshold=fixedGap/(5*savingPerKm)
        assert.ok(threshold<=100000)
        assert.ok(text.includes('年約'+Math.round(threshold).toLocaleString('ja-JP')+'km'),path)
      } else {
        assert.match(text,/入力範囲（0〜10万km\/年）/)
      }
      assert.match(text,/走行距離で整備費や売却額も変わり得ます/)
      assert.match(text,/期間別の支出比較（3・5・7・10年、売却額は含めない）/)
      for(const years of [3,5,7,10]) { assert.ok(text.includes(years+'年：')); assert.ok(text.includes(currency(3000000+years*(annualGas+100000))));assert.ok(text.includes(currency(3350000+years*(annualHybrid+120000)))) }
      const usage=await page.evaluate(()=>window.__ownershipQA)
      assert.deepEqual(usage,[{page_path:path,calculation_scope:'fuel-only'},{page_path:path,calculation_scope:'full-assumptions'}])
      const rb=await result.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));assert.ok(rb.scroll<=rb.client+1,JSON.stringify(rb))
      await form.locator('[name=gasEconomy]').fill('0')
      assert.equal(await form.evaluate(el=>el.checkValidity()),false)
      const bounds=await form.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
      assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify(bounds))
      checked.push({path,width,ownership:true,ownershipCrossover:true,horizons:true,usageEvent:true,hubLink:true,invalidInputRejected:true})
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
    await page.goto(origin+'/rav4-50-vs-60.html')
    const parking=page.locator('#rav4-parking-size-check')
    await parking.waitFor({state:'visible'})
    const jump=page.locator('[aria-label="結論"] a[href="#rav4-parking-size-check"]')
    assert.equal(await jump.count(),1)
    await jump.click()
    const parkForm=parking.locator('form')
    for(const [key,value] of Object.entries({width:2055,height:1700,depth:4610,margin:100})) await parkForm.locator('[name='+key+']').fill(String(value))
    await parkForm.locator('button[type=submit]').click()
    const parkResults=parking.locator('.rav4-parking-result')
    assert.equal(await parkResults.locator('p').count(),3)
    assert.match(await parkResults.locator('p').nth(2).innerText(),/Adventure.*奥行きとの差 -10mm.*正の余裕がありません/)
    await parkForm.locator('[name=depth]').fill('0')
    assert.equal(await parkForm.evaluate(el=>el.checkValidity()),false)
    const pb=await parking.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));assert.ok(pb.scroll<=pb.client+1,JSON.stringify(pb))
    checked.push({path:'/rav4-50-vs-60.html',width,parkingEnvelope:true,invalidInputRejected:true})
    await page.close()
  }
  console.log(JSON.stringify({checked,externalRequestsAllowed:0,externalRequestsBlocked,realAdClicks:0}))
} finally {await browser.close()}
