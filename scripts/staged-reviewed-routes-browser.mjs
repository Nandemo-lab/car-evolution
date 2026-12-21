import { installQaNetworkGuard,closeGuardedContext,closeGuardedBrowser } from './night-qa-guard-lifecycle.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
const origin=process.argv[2]||'http://127.0.0.1:4387'
const scope=process.argv[3]||'inspection-entry-45'
assert(['tanto-kicks-43','prius-ownership-44','inspection-entry-45','voxy-roox-entry-48'].includes(scope),'Explicit candidate route scope required')
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin),'local isolated origin only')
const rows=JSON.parse(readFileSync('docs/operations/affiliate-top-entry-review-20261220.json','utf8')).rows.filter(r=>r.placementDecision?.type==='internal-link-only')
const tanto=rows.find(row=>row.path==='/tanto-la600s-zenki-kouki.html')
assert(tanto&&tanto.routes.length===1,'historical TANTO cohort must stay unchanged')
tanto.routes.push({to:'/used-car-estimate-repair-warranty-total.html'},{to:'/inspection-before-replacement-repair-or-sell.html'})
const kicks=rows.find(row=>row.path==='/cars/kicks.html')
assert(kicks&&kicks.routes.length===1,'historical KICKS cohort must stay unchanged')
kicks.routes.push({to:'/used-car-delivery-cash-optional-insurance-loan.html'})
rows.push({path:'/freed-gen1-vs-gen2.html',routes:['/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html','/used-car-estimate-repair-warranty-total.html','/freed-gb5-used-check.html'].map(to=>({to}))})
rows.push({path:'/choose-two-vehicles.html',routes:['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html','/car-tax-insurance-maintenance-budget.html','/car-loan-three-five-ten-year-ownership.html'].map(to=>({to}))})
if(scope!=='tanto-kicks-43')rows.push({path:'/prius-30-vs-50.html',routes:[{to:'/car-loan-three-five-ten-year-ownership.html'}]})
if(['inspection-entry-45','voxy-roox-entry-48'].includes(scope)){const nbox=rows.find(r=>r.path==='/n-box-jf1-zenki-kouki.html');assert(nbox&&nbox.routes.length===3);nbox.routes.push({to:'/car-loan-three-five-ten-year-ownership.html'})}
if(scope==='voxy-roox-entry-48')rows.push({path:'/voxy-60-vs-70.html',routes:[{to:'/used-car-estimate-repair-warranty-total.html'}]},{path:'/roox-b4-vs-bb.html',routes:[{to:'/used-car-estimate-repair-warranty-total.html'},{to:'/car-tax-insurance-maintenance-budget.html'}]})
const expectedPages=scope==='voxy-roox-entry-48'?56:scope==='tanto-kicks-43'?50:52, expectedClicks=scope==='voxy-roox-entry-48'?96:scope==='inspection-entry-45'?90:scope==='prius-ownership-44'?88:86
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})})
let clicks=0,externalBlocked=0,pages=0;const failures=[]
try{for(const width of [390,1440]){const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')externalBlocked++});const page=await context.newPage();await page.addInitScript(()=>{window.__routeEvents=[];window.addEventListener('carvista:analytics',e=>window.__routeEvents.push(e.detail));document.addEventListener('click',e=>{const a=e.target?.closest?.('a[href]');if(a&&window.__testRoute&&new URL(a.href).origin===location.origin&&new URL(a.href).pathname===window.__testRoute)e.preventDefault()},true)});for(const row of rows){try{assert.equal((await page.goto(origin+row.path,{waitUntil:'load',timeout:15000}))?.status(),200);for(const {to} of row.routes){const i=await page.evaluate(to=>{window.__testRoute=to;window.__routeEvents=[];return [...document.querySelectorAll('a[href]')].findIndex(a=>new URL(a.href).pathname===to&&new URL(a.href).origin===location.origin&&a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden')},to);assert(i>=0,`missing target ${to}`);await page.locator('a[href]').nth(i).click({timeout:4000});const events=await page.evaluate(()=>window.__routeEvents.slice());assert.deepEqual(events.filter(e=>e.name==='open_reviewed_purchase_route'),[{name:'open_reviewed_purchase_route',parameters:{page_path:row.path,destination:to,placement:'editorial',placement_slot:'reviewed-purchase-route'}}]);assert.equal(events.filter(e=>/^click_(vehicle_valuation|used_car_search|auto_insurance_quote|vehicle_inspection_quote)$/.test(e.name)).length,0);assert.equal(new URL(page.url()).pathname,row.path);clicks++}pages++}catch(e){failures.push({path:row.path,width,error:String(e.message).slice(0,250)})}}await closeGuardedContext(context)}}finally{await closeGuardedBrowser(browser)}console.log(JSON.stringify({scope,pages,expectedPages,clicks,expectedClicks,externalBlocked,externalAllowed:0,adClicks:0,failures},null,2));if(failures.length||pages!==expectedPages||clicks!==expectedClicks)process.exitCode=1

