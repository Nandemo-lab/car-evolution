import { installQaNetworkGuard } from './night-qa-guard-lifecycle.mjs'
import {closeGuardedContext,closeGuardedBrowser} from './night-qa-guard-lifecycle.mjs'
import { chromium } from 'playwright'
import { reviewedTerms } from './phase-v-1018-candidate-gate.mjs'

const [origin, mode] = process.argv.slice(2)
if (!['https://carvista.jp','http://127.0.0.1:4182'].includes(origin) || !['selected','official','all'].includes(mode)) throw Error('Unapproved browser audit origin/mode')
const official = {
  '/cars/roox.html':['198万2,200円','ROCK CREEK'],
  '/roox-b4-vs-bb.html':['198万2,200円','ROCK CREEK'],
  '/cars/freed.html':['344万4,100円','BLACK STYLE'],
  '/freed-gen2-vs-gen3.html':['344万4,100円','BLACK STYLE'],
  '/cars/delica-mini.html':['2026年12月','200万9,700円'],
  '/delica-mini-b3-vs-ba.html':['200万9,700円','非装着'],
  '/delica-mini-ba-ek-space-2025-five-vs-three-modes.html':['1,843,600円','1,895,300円'],
}
const browser = await chromium.launch({headless:true})
const test = async (entries,width,expand=false) => {
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'})
  await installQaNetworkGuard(context,origin)
  const page=await context.newPage()
  try {
    for(const [path,terms] of Object.entries(entries)) {
      const response=await page.goto(origin+path,{waitUntil:'load'})
      if(expand && path.startsWith('/cars/')) {
        const guide=page.locator('#generation-guide-summary')
        if(await guide.count()) await guide.click()
        for(const details of await page.locator('details:not([open]) > summary').all()) if(await details.isVisible()) await details.click()
      } else if(expand) {
        const more=page.getByText('装備差・公式根拠・注意事項',{exact:true})
        if(await more.count()) await more.click()
      }
      const state=await page.evaluate(()=>({
        body:document.body.innerText,
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        canonical:document.querySelector('link[rel=canonical]')?.href,
        broken:[...document.querySelectorAll('main img')].filter(img=>img.complete&&img.naturalWidth===0).length
      }))
      if(response?.status()!==200 || state.overflow || state.broken || state.canonical!=='https://carvista.jp'+path || !terms.every(t=>state.body.includes(t))) throw Error(path+' '+width+'px: rendered facts, canonical, image or mobile layout failed')
    }
  } finally {await closeGuardedContext(context)}
}
try {
  if(mode==='selected'||mode==='all') {
    if(Object.keys(reviewedTerms).length!==8) throw Error('Unexpected reviewed selection')
    for(const width of [375,390,430]) await test(reviewedTerms,width)
  }
  if(mode==='official'||mode==='all') await test(official,390,true)
  console.log(JSON.stringify({origin,selectedMobileConditions:mode==='official'?0:24,officialRenderedPages:mode==='selected'?0:7,failures:0,externalRequestsBlocked:true,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0}))
} finally {await closeGuardedBrowser(browser)}

