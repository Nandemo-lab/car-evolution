import { installQaNetworkGuard } from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=process.argv[2]
const scope=process.argv[3]
assert(['http://127.0.0.1:4182','https://carvista.jp'].includes(origin),'Unreviewed browser origin')
assert(['gsc','entries'].includes(scope),'Unreviewed browser scope')
const navigationRetries=[]
async function open(page,path,width){
  const get=()=>page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:30000})
  try{return await get()}catch(e){
    if(origin!=='https://carvista.jp'||e?.name!=='TimeoutError'||!/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(e.message)||navigationRetries.length>=3||navigationRetries.some(x=>x.path===path&&x.width===width))throw e
    const row={path,width,reason:'navigation-timeout',passed:false};navigationRetries.push(row)
    const response=await get();row.passed=true;return response
  }
}
if(scope==='gsc'){
  const paths=['/cars/spacia.html','/rav4-50-vs-60.html','/serena-c28-2026-black-edition.html','/roomy-tank-thor-justy.html','/cars/n-box.html','/cars/vezel.html','/cars/sienta.html','/n-box-jf1-zenki-kouki.html','/used-car-estimate-repair-warranty-total.html']
  const browser=await chromium.launch({headless:true});const results=[]
  try {
    for(const path of paths) for(const width of [375,390,1440]){
      const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
      await installQaNetworkGuard(context,origin)
      const page=await context.newPage()
      const response=await open(page,path,width)
      assert.equal(response.status(),200,path)
      await page.waitForFunction(()=>window.__carvistaStageGuardReady===true,null,{timeout:10000})
      const state=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,text:document.body.innerText,title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href}))
      assert(state.width<=state.viewport+2,path+' overflow');assert(state.title&&state.description&&state.canonical?.endsWith(path),path+' metadata')
      const checkLink=async href=>assert(await page.locator('a[href="'+href+'"]:visible').count()>0,path+' '+href)
      if(path==='/cars/spacia.html'){
        assert.match(state.title,/型式・年式一覧/);assert.match(state.text,/3世代・5型式/);assert.match(state.text,/2015年改良～ MK42S/);assert.match(state.text,/MK94S（自然吸気）／MK54S（ターボ仕様）/)
        await checkLink('/spacia-model-code-years.html');await checkLink('/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html');
        const detail=await page.request.get(origin+'/spacia-model-code-years.html',{maxRedirects:0});assert.equal(detail.status(),200);const detailHtml=await detail.text();for(const a of ['mk32s','mk42s','mk53s','mk94s'])assert(detailHtml.includes('id="'+a+'"'))
      }
      if(path==='/rav4-50-vs-60.html'){assert.match(state.title,/サイズ・全長・車幅・高さ/);assert.match(state.text,/1,685mmから1,680mmへ5mm/);assert.match(state.text,/145mm.*120mm/);await checkLink('/parking-clearance.html')}
      if(path==='/serena-c28-2026-black-edition.html'){assert.match(state.text,/3,932,500円ですが定員は8人と7人/);assert.match(state.text,/3,385,800円/);await checkLink('/serena-c28-2026-black-vs-autech-line-seven-eight.html')}
      if(path==='/roomy-tank-thor-justy.html'){assert.match(state.text,/98万円.*2万円.*88万円.*12万円.*100万円/);assert.match(state.text,/仮の数字/);await checkLink('/used-car-estimate-repair-warranty-total.html')}
              if(path==='/cars/n-box.html'){assert.match(state.title,/JF1とJF3の違い/);assert.match(state.text,/JF1とJF2の違いは同じ初代のFF／4WD/);await checkLink('/n-box-jf1-vs-jf3.html');await checkLink('/used-car-estimate-repair-warranty-total.html')}
              if(path==='/cars/vezel.html'){assert.match(state.title,/RV3\/RV4・RV5\/RV6/);assert.match(state.text,/RV3＝2代目ガソリンFF、RV4＝同4WD。RV5＝2代目e:HEV FF、RV6＝同4WD/);await checkLink('/vezel-rv-2021-ehev-x-ff-vs-4wd.html');await checkLink('/vezel-2026-ehev-x-vs-z-grade.html')}
              if(path==='/cars/sienta.html'){assert.match(state.text,/MXPC10Gはガソリン2WD、MXPL10Gはハイブリッド2WD、MXPL15GはハイブリッドE-Four/);assert.match(state.text,/型式だけでは5人・7人乗りやグレードは確定しません/);await checkLink('/sienta-10-model-codes.html');await checkLink('/sienta-gen1-vs-gen2.html');await checkLink('/sienta-2025-z-efour-five-vs-seven-cargo.html')}
              if(path==='/n-box-jf1-zenki-kouki.html'){assert.match(state.title,/JF1 前期と後期の違い/);assert.match(state.text,/仮例：前期67万円・後期71万円/);await checkLink('/used-car-estimate-repair-warranty-total.html')}
              if(path==='/used-car-estimate-repair-warranty-total.html'){assert.match(state.text,/仮定の金額と利用者自身の二つの見積書を区別/);assert.match(state.text,/実際の販売・成約データではなく/);assert.match(state.text,/未確定の作業は0円扱いにせず/);assert.equal(await page.locator('.offer-compare input[required]').count(),6);assert(await page.locator('.offer-compare button[type="submit"]').isVisible())}
      results.push({path,width,noOverflow:true,metadata:true});await closeGuardedContext(context)
    }
  }finally{await closeGuardedBrowser(browser)}
  console.log(JSON.stringify({origin,checked:results,externalRequestsAllowed:0,realAdClicks:0,navigationRetries}))
}
if(scope==='entries'){
  const paths=['/noah-80-vs-90.html','/n-box-jf1-zenki-kouki.html','/cars/noah.html','/cars/voxy.html','/parking-clearance.html']
  const browser=await chromium.launch({headless:true});const results=[]
  try {
    for(const path of paths) for(const width of [375,390,1440]){
      const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
      await installQaNetworkGuard(context,origin)
      const page=await context.newPage()
      const response=await open(page,path,width)
      assert.equal(response.status(),200,path)
      await page.waitForFunction(()=>window.__carvistaStageGuardReady===true,null,{timeout:10000})
      const state=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,text:document.body.innerText,title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href}))
      assert(state.width<=state.viewport+2,path+' overflow')
      assert(state.title&&state.description&&state.canonical?.endsWith(path),path+' metadata')
      if(path==='/noah-80-vs-90.html'){assert(await page.locator('a[href="/parking-clearance.html"]').first().isVisible());assert.match(state.description,/駐車枠の余裕を計算/)}
      if(path==='/n-box-jf1-zenki-kouki.html'){assert.match(state.title,/中古車の選び方/);assert.match(state.text,/仮例：前期67万円・後期71万円/);const summary=page.locator('summary').filter({hasText:'型式・仕様・購入前確認'}).first();assert(await summary.isVisible());const panel=summary.locator('..');if(!await panel.evaluate(e=>e.open))await summary.click();assert(await panel.evaluate(e=>e.open));const detail=(await panel.innerText()).replace(/\s+/g,' ');assert.match(detail,/55万円.*12万円＝67万円.*68万円.*3万円＝71万円/);assert.match(detail,/二重加算せず/)}
      if(['/cars/noah.html','/cars/voxy.html','/noah-80-vs-90.html'].includes(path)){
        const val=page.locator('details[data-vehicle-intent="valuation"]')
        assert(await val.isVisible());assert.match(await val.innerText(),/手放す/);assert(await val.locator('a[data-commerce-step="valuation-precheck"]').isVisible())
      }
      results.push({path,width,noOverflow:true,metadata:true})
      await closeGuardedContext(context)
    }
  }finally{await closeGuardedBrowser(browser)}
  console.log(JSON.stringify({origin,checked:results,externalRequestsAllowed:0,realAdClicks:0,navigationRetries}))
}

