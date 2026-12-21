// Verify the exact reviewed purchase guides on the staged package or live
// Worker, without sending an advertiser/analytics request or clicking ads.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import {installQaNetworkGuard,validateQaOrigin} from './night-qa-guard-lifecycle.mjs'
import {closeGuardedPage,closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import prius from '../src/cars/prius.js'
import cx5 from '../src/cars/cx-5.js'
import hustler from '../src/cars/hustler.js'
import solio from '../src/cars/solio.js'
import vellfire from '../src/cars/vellfire.js'

const [origin='http://127.0.0.1:4182']=process.argv.slice(2)
validateQaOrigin(origin)
const entries=[
  ['prius',prius,['MXWH60は2.0L HEV','ZVW60は1.8L HEV','MXWH61は2.0L PHEV'],['/prius-60-hev-vs-phev-choice.html','/prius-30-vs-50.html']],
  ['cx-5',cx5,['整備履歴','同じ保有年数','車庫の開口部'],['/cx-5-kf-vs-km.html','/cx5-kf-gas-vs-diesel-2020.html','/cx5-ke-2012-vs-2015-front-face.html','/cx5-kf-2017-vs-2021-face.html']],
  ['hustler',hustler,['燃料代、支払総額、整備費','対象グレード','冬タイヤ'],['/hustler-mr92-2026-x-na-vs-turbo-ff-cost.html','/hustler-mr92-2026-g-vs-x-safety-cabin.html']],
  ['solio',solio,['MA47S','5AA-MAD7S','標準車MZ・バンディットMVに限られる'],['/solio-2020-mild-vs-2022-hybrid.html','/solio-2025-mx-vs-mz-option-budget.html']],
  ['vellfire',vellfire,['TAHA40W','AAHH40W','6人乗りPHEVがAAHP45W'],['/vellfire-30-zenki-kouki.html','/vellfire-40-z-premier-turbo-hybrid-five-year-cost.html']],
]
const widths=[390,1440], checked=[], navigationRetries=[]
const browser=await chromium.launch({headless:true})
try{
  for(const width of widths){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
    await installQaNetworkGuard(context,origin)
    try{
      for(const [name,config,terms,links] of entries){
        const path='/cars/'+name+'.html'
        let page=await context.newPage()
        const go=()=>page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:30000})
        try{
          let response
          try{response=await go()}
          catch(error){
            if(origin!=='https://carvista.jp'||error?.name!=='TimeoutError'||!/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(error.message)||navigationRetries.length>=3)throw error
            const record={path,width,reason:'navigation-timeout',passed:false}
            navigationRetries.push(record)
            await closeGuardedPage(page)
            page=await context.newPage()
            response=await go()
            record.passed=true
          }
          assert.equal(response?.status(),200,path)
          assert.equal(page.url(),origin+path)
          await page.waitForFunction(()=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded'&&document.querySelector('.generation-quick-guide'),null,{timeout:10000})
          const state=await page.evaluate(()=>({
            canonical:document.querySelector('link[rel=canonical]')?.href,
            title:document.title,
            description:document.querySelector('meta[name=description]')?.content,
            guide:document.querySelector('.generation-quick-guide')?.innerText,
            links:[...document.querySelectorAll('.generation-quick-guide [data-quick-guide-link]')].map(a=>a.getAttribute('href')),
            noOverflow:document.documentElement.scrollWidth<=innerWidth+2,
          }))
          assert.equal(state.canonical,'https://carvista.jp'+path,path)
          assert.equal(state.title,config.seo.title,path+' title')
          assert.equal(state.description,config.seo.description,path+' description')
          for(const term of terms)assert(state.guide.includes(term),path+' missing '+term)
          assert.deepEqual(state.links,links,path+' links')
          for(const href of links)assert(await page.locator('[data-quick-guide-link][href="'+href+'"]').isVisible(),href)
          if(name==='cx-5')for(const href of ['/cx5-ke-2012-vs-2015-front-face.html','/cx5-kf-2017-vs-2021-face.html'])assert(await page.locator('[data-vehicle-guide][href="'+href+'"]').first().isVisible(),href)
          assert(state.noOverflow,path+' overflow')
          checked.push({path,width,terms:terms.length,links:links.length,metadata:true,canonical:true,noOverflow:true})
        }finally{await closeGuardedPage(page)}
      }
    }finally{await closeGuardedContext(context)}
  }
  console.log(JSON.stringify({origin,checked,navigationRetries,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0}))
}finally{await closeGuardedBrowser(browser)}


