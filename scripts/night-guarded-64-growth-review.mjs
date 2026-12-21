import { installQaNetworkGuard } from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=process.argv[2]
assert(['http://127.0.0.1:4182','https://carvista.jp'].includes(origin),'Unreviewed browser origin')
const browser=await chromium.launch({headless:true})
const report={source:'7f541b8054e04752da6924e9f15b6b2e7e9e6797',carHubs:0,additionalHubWidths:0,indexValueWidths:0,privacyWidths:0,twoCarWidths:0,familyBudgetWidths:0,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0}
try {
  for(const width of [375,390,430]){
    const context=await browser.newContext({viewport:{width,height:812},isMobile:true,hasTouch:true,serviceWorkers:'block'})
    await installQaNetworkGuard(context,origin)
    const page=await context.newPage()
    for(const [path,title,copy] of [
      ['/cars/levorg.html',/レヴォーグ/,/VM/],
      ['/cars/raize.html',/ライズ/,/A200A/],
      ['/cars/forester.html',/フォレスター歴代型式一覧/,/SJとSKの違い/],
      ['/cars/serena.html',/セレナ歴代の顔/,/実車写真集ではなく/],
      ['/cars/delica-mini.html',/デリカミニ歴代・型式一覧/,/214,500円/]
    ]){
      assert.equal((await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
      assert.match(await page.title(),title)
      console.error('hub review',path,width)
      await page.waitForFunction(pattern=>new RegExp(pattern).test(document.body.innerText),copy.source,{timeout:10000})
      if(path==='/cars/serena.html'){
        const details=page.locator('.generation-guide details.history-disclosure')
        if(!await details.evaluate(el=>el.open)) await details.locator('summary').click()
        assert(await details.getByText('実車写真集ではなく',{exact:false}).isVisible(),'Expanded history image disclosure missing')
      }
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      report.carHubs++
    }
    for(const [path,copy,links] of [
      ['/cars/solio.html','2013年11月18日改良',['/solio-family-used-check.html','/roomy-solio-family-compare.html']],
      ['/cars/vellfire.html','ANH20W・ANH25W',['/vellfire-20-vs-30.html','/vellfire-30-vs-40.html']],
      ['/cars/hustler.html','MR52SとMR92Sはターボの有無が違う',['/hustler-2014-vs-2026-exterior.html']],
      ['/cars/esquire.html','後期の発売日は2017年7月3日',['/esquire-2014-vs-2017-face-premium.html']],
      ['/cars/crosstrek.html','GUDが2.0L e-BOXERのFWD',['/crosstrek-gu-2023-fwd-vs-awd-city-winter.html']],
      ['/cars/harrier.html','外観の精度不足で非掲載',['/harrier-80-hev-vs-phev-2022.html']],
      ['/cars/noah.html','80系中古車の確認順',['/noah-80-used-check.html','/noah-voxy-90-used-check.html']],
      ['/cars/voxy.html','90系の7人・8人乗りを選ぶ',['/voxy-90-grade-seats-check.html','/noah-voxy-80-used-compare.html']],
      ['/cars/delica-d5.html','2018年4月の公式グレード表',['/delica-d5-before-after-2019.html']],
      ['/cars/cr-v.html','RS6には通常のRSとBLACK EDITION',['/crv-rs-harrier80-2026-family-choice.html','/choose-two-vehicles.html']],
      ['/voxy-90-gas-vs-hybrid-choice.html','自分の見積額・保有年数で購入・維持・売却費を比較する',['#voxy-fuel-title']],
      ['/jimny-sierra-vs-nomade.html','側面の乗降用ドアはシエラ2枚・ノマド4枚',['/jimny-jb64-vs-sierra-jb74-2018.html']],
      ['/prius-30-vs-50.html','車検証の型式欄で通常HEVのZVW30なら30系',['/prius-30-50-used-check.html']]
    ]){
      assert.equal((await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
      console.error('additional hub review',path,width)
      await page.waitForFunction(text=>document.body.innerText.includes(text),copy,{timeout:10000})
      for(const to of links)await page.locator('a[href="'+to+'"]:visible').first().waitFor({state:'visible',timeout:10000})
      if(['/cars/noah.html','/cars/voxy.html'].includes(path)){
        const cards=await page.locator('.vehicle-guides-grid a[data-vehicle-guide]').evaluateAll(els=>els.slice(0,2).map(el=>el.getAttribute('href')))
        assert.deepEqual(cards,links)
      }
      if(path==='/voxy-90-gas-vs-hybrid-choice.html'){
        const go=page.locator('.guide-answer a[href="#voxy-fuel-title"]')
        await go.click()
        await page.locator('#voxy-fuel-title').waitFor({state:'visible',timeout:10000})
        assert.equal(await page.locator('[data-ownership-calculator]').count(),1)
        assert(new URL(page.url()).hash==='#voxy-fuel-title')
      }
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      report.additionalHubWidths++
    }
    for(const [from,to,heading] of [
      ['/cars/serena.html','/serena-c28-2026-black-edition.html','7席で足りる場合に11万円の価格差を判断する'],
      ['/cars/roomy.html','/roomy-tank-thor-justy.html','別ブランドの兄弟車を同じ条件で買うための見積チェック']
    ]){
      console.error('index value review',from,width)
      assert.equal((await page.goto(origin+from,{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
      const inbound=page.locator('section[aria-label] a[href="'+to+'"]').first()
      await inbound.waitFor({state:'visible',timeout:10000})
      await inbound.click()
      await page.waitForURL(origin+to)
      await page.getByRole('heading',{name:heading}).waitFor({state:'visible',timeout:10000})
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      report.indexValueWidths++
    }
    assert.equal((await page.goto(origin+'/second-car-household-first-year-overlapping-cost.html',{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
    const root=page.locator('[data-existing-cash-decision="second-car-household-first-year-overlapping-cost"]')
    const inputs={oldLoanMonthlyYen:20000,oldLoanMonths:6,newLoanMonthlyYen:30000,oldRunningMonthlyYen:10000,newRunningMonthlyYen:8000,newInitialCashYen:120000,parkingMonthlyYen:12000,saleAfterMonths:4,payoffYen:40000,saleProceedsYen:150000}
    for(const [name,value] of Object.entries(inputs))await root.locator('[name="'+name+'"]').fill(String(value))
    await root.getByRole('button',{name:'初年度の現金支払を試算'}).click()
    await page.waitForFunction(()=>document.querySelector('[data-existing-cash-decision="second-car-household-first-year-overlapping-cost"] [role="status"]')?.textContent.includes('960,000円'),null,{timeout:10000})
    assert.match(await root.getByRole('status').innerText(),/634,000円/)
    await root.locator('[name="newRunningMonthlyYen"]').fill('')
    assert.match(await root.getByRole('status').innerText(),/再計算/)
    await root.getByRole('button',{name:'初年度の現金支払を試算'}).click()
    assert.match(await root.getByRole('status').innerText(),/未入力の追加車の月額維持費は未計上/)
    report.twoCarWidths++
    assert.equal((await page.goto(origin+'/seven-seat-compact-vs-minivan-total-budget.html',{waitUntil:'domcontentloaded',timeout:30000})).status(),200)
    await page.getByRole('heading',{name:'7人乗り候補ごとの保険料を年額予算に反映'}).waitFor({timeout:10000})
    await page.locator('[data-managed-program="insuranceQuote"]').waitFor({timeout:10000})
    assert.equal(await page.locator('[data-managed-program]').count(),1)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    report.familyBudgetWidths++
    await page.goto(origin+'/privacy.html',{waitUntil:'domcontentloaded',timeout:30000})
    const policyText=await page.locator('main').innerText()
    for(const value of ['ガリバー','カーネクスト','インズウェブ','50％以上で1秒以上']) assert(policyText.includes(value),'Missing privacy disclosure: '+value)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    report.privacyWidths++
    await closeGuardedContext(context)
  }
} finally {await closeGuardedBrowser(browser)}
assert.deepEqual([report.carHubs,report.additionalHubWidths,report.indexValueWidths,report.privacyWidths,report.twoCarWidths,report.familyBudgetWidths,report.externalRequestsAllowed,report.realAdClicks,report.realImpressions],[15,39,6,3,3,3,0,0,0])
console.log(JSON.stringify(report))

