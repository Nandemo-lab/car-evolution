import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reviewedPurchaseRouteClickDetails as details, reviewedPurchaseRoutePairs} from '../src/reviewed-purchase-route-events.js'
const origin='https://carvista.jp'
const anchor=(href, commerce=false)=>({getAttribute:n=>n==='href'?href:null,hasAttribute:n=>commerce&&n==='data-commerce-step'})
const review=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-top-entry-review-20261220.json',import.meta.url),'utf8'))
const rows=review.rows.filter(r=>r.placementDecision?.type==='internal-link-only')
test('exact reviewed 23 sources and 33 route pairs produce bounded click details',()=>{
  let pairs=0
  for(const row of rows)for(const route of row.routes){
    const event=details(anchor(`${route.to}?note=private#selected`),row.path,origin)
    assert.deepEqual(event,{name:'open_reviewed_purchase_route',parameters:{page_path:row.path,destination:route.to,placement:'editorial',placement_slot:'reviewed-purchase-route'}})
    pairs++
  }
  assert.equal(rows.length,23);assert.equal(pairs,33)
})
test('reject external, non-reviewed, credential-bearing, commerce and unknown links',()=>{
  const row=rows[0], to=row.routes[0].to
  for(const href of ['https://example.com'+to,'https://px.a8.net/svt/ejp','/not-reviewed.html','mailto:x@example.com','https://private@carvista.jp'+to,''])assert.equal(details(anchor(href),row.path,origin),null)
  assert.equal(details(anchor(to,true),row.path,origin),null)
  assert.equal(details(anchor(to),'/',origin),null)
  assert.equal(details(anchor(to),row.path,'invalid'),null)
  assert.equal(details(null,row.path,origin),null)
})
test('existing purchase-tool listener has precedence and no duplicate analytics dispatch',()=>{
  const code=readFileSync(new URL('../src/analytics.js',import.meta.url),'utf8')
  assert.match(code,/purchaseToolClickDetails\(link,[\s\S]*?\|\| reviewedPurchaseRouteClickDetails\(link,[\s\S]*?if \(details\) trackEvent\(details.name, details.parameters\)/)
})

test('FREED comparison extension measures existing three editorial routes only',()=>{
 const from='/freed-gen1-vs-gen2.html'
 const expected=['/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html','/used-car-estimate-repair-warranty-total.html','/freed-gb5-used-check.html']
 const pairs=reviewedPurchaseRoutePairs()
 assert.equal(pairs.length,43);assert.equal(new Set(pairs.map(p=>p.source)).size,25)
 assert.deepEqual(pairs.filter(r=>r.source===from).map(r=>r.destination),expected)
 for(const to of expected)assert.deepEqual(details(anchor(to+'?private=1#quote'),from,origin),{name:'open_reviewed_purchase_route',parameters:{page_path:from,destination:to,placement:'editorial',placement_slot:'reviewed-purchase-route'}})
 assert.equal(details(anchor('https://px.a8.net/svt/ejp'),from,origin),null)
 assert.equal(details(anchor('/cars/freed.html'),from,origin),null)
})

test('comparison tool four conditional editorial routes, no ad click or query info',()=>{
 const from='/choose-two-vehicles.html'
 const expected=['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html','/car-tax-insurance-maintenance-budget.html','/car-loan-three-five-ten-year-ownership.html']
 const html=readFileSync(new URL('../choose-two-vehicles.html',import.meta.url),'utf8')
 assert.deepEqual(reviewedPurchaseRoutePairs().filter(r=>r.source===from).map(r=>r.destination),expected)
 for(const to of expected){assert.equal(html.split('href="'+to+'"').length,2);assert.deepEqual(details(anchor(to+'?private=123#form'),from,origin),{name:'open_reviewed_purchase_route',parameters:{page_path:from,destination:to,placement:'editorial',placement_slot:'reviewed-purchase-route'}})}
 assert(!/px\.a8\.net|www\d+\.a8\.net/.test(html));assert.equal(details(anchor('https://px.a8.net/svt/ejp'),from,origin),null)
})


test('TANTO and KICKS decisions measured only in the new 43-pair cohort',()=>{
 const from='/tanto-la600s-zenki-kouki.html'
 const old=reviewedPurchaseRoutePairs('fixed-40'), next=reviewedPurchaseRoutePairs('tanto-kicks-43')
 assert.equal(old.length,40);assert.equal(next.length,43)
 const added=next.filter(x=>!old.some(y=>x.source===y.source&&x.destination===y.destination))
 assert.deepEqual(added,[{source:from,destination:'/used-car-estimate-repair-warranty-total.html'},{source:from,destination:'/inspection-before-replacement-repair-or-sell.html'},{source:'/cars/kicks.html',destination:'/used-car-delivery-cash-optional-insurance-loan.html'}])
 for(const {source,destination} of added){
  assert.equal(details(anchor(destination+'?private=oops#quote'),source,origin).parameters.destination,destination)
  assert.equal(details(anchor(destination,true),source,origin),null)
 }
 assert.throws(()=>reviewedPurchaseRoutePairs('other'))
})

import kicks from '../src/cars/kicks.js'
import tanto from '../src/data/comparisons/tanto-la600s-zenki-kouki.js'
test('TANTO existing neutral links and the KICKS new insurance guide are exact and text-only',()=>{
 for(const href of ['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html'])assert.equal(tanto.purchaseLinks.filter(x=>x.href===href).length,1)
 const href='/used-car-delivery-cash-optional-insurance-loan.html'
 const guides=kicks.guides.filter(x=>x.href===href);assert.equal(guides.length,1)
 assert.deepEqual(Object.keys(guides[0]),['href','label','description'])
 assert.match(guides[0].description,/シエンタの計算例/)
 assert.match(guides[0].description,/補償開始日と初回保険料の支払日/)
 assert.doesNotMatch(JSON.stringify(guides[0]),/a8\.net|data-managed-program|a8mat/)
 assert.equal(kicks.guides[2].href,'/used-car-estimate-repair-warranty-total.html')
})

test('PRIUS neutral next-step route is measured in a separately versioned 44-pair cohort',()=>{
 const from='/prius-30-vs-50.html',to='/car-loan-three-five-ten-year-ownership.html'
 const old=reviewedPurchaseRoutePairs('tanto-kicks-43'),next=reviewedPurchaseRoutePairs('prius-ownership-44')
 assert.equal(old.length,43);assert.equal(next.length,44)
 assert.equal(new Set(next.map(x=>x.source)).size,26)
 assert.deepEqual(next.filter(x=>!old.some(y=>x.source===y.source&&x.destination===y.destination)),[{source:from,destination:to}])
 assert.deepEqual(details(anchor(to+'?private=omit#month'),from,origin),{name:'open_reviewed_purchase_route',parameters:{page_path:from,destination:to,placement:'editorial',placement_slot:'reviewed-purchase-route'}})
 assert.equal(details(anchor('https://px.a8.net/svt/ejp'),from,origin),null)
 assert.equal(details(anchor(to,true),from,origin),null)
})

import voxy6070 from '../src/data/comparisons/voxy-60-vs-70.js'
import rooxb4bb from '../src/data/comparisons/roox-b4-vs-bb.js'
test('VOXY and ROOX measure three existing neutral decision links only in the 48-pair cohort',()=>{
 const old=reviewedPurchaseRoutePairs('inspection-entry-45'),next=reviewedPurchaseRoutePairs('voxy-roox-entry-48')
 const added=[{source:'/voxy-60-vs-70.html',destination:'/used-car-estimate-repair-warranty-total.html'},{source:'/roox-b4-vs-bb.html',destination:'/used-car-estimate-repair-warranty-total.html'},{source:'/roox-b4-vs-bb.html',destination:'/car-tax-insurance-maintenance-budget.html'}]
 assert.equal(next.length,48);assert.equal(new Set(next.map(x=>x.source)).size,28)
 assert.deepEqual(next.filter(x=>!old.some(y=>x.source===y.source&&x.destination===y.destination)),added)
 for(const x of added){const data=x.source.startsWith('/voxy')?voxy6070:rooxb4bb;assert.equal(data.purchaseLinks.filter(link=>link.href===x.destination).length,1);assert.equal(details(anchor(x.destination+'?private=1#form'),x.source,origin).parameters.destination,x.destination);assert.equal(details(anchor(x.destination,true),x.source,origin),null)}
 assert.equal(details(anchor('/trade-in-vs-separate-sale.html'),'/voxy-60-vs-70.html',origin),null)
 assert.equal(details(anchor('https://px.a8.net/svt/ejp'),'/roox-b4-vs-bb.html',origin),null)
})

test('new measurement sources and destinations are already pinned public paths outside source SEO locks',()=>{
 const pinned=JSON.parse(readFileSync(new URL('../docs/operations/rakuten-pilot-pinned-public-paths-20261221.json',import.meta.url),'utf8'))
 const locks=JSON.parse(readFileSync(new URL('../docs/operations/seo-growth-27-lock-review-20261220.json',import.meta.url),'utf8')).lockReview.map(x=>x.path)
 const old=reviewedPurchaseRoutePairs('inspection-entry-45')
 const added=reviewedPurchaseRoutePairs('voxy-roox-entry-48').filter(x=>!old.some(y=>x.source===y.source&&x.destination===y.destination))
 assert.equal(pinned.paths.length,1018);assert.equal(locks.length,27);assert.equal(added.length,3)
 for(const {source,destination} of added){assert(pinned.paths.includes(source));assert(pinned.paths.includes(destination));assert(!locks.includes(source))}
})

import roomy from '../src/cars/roomy.js'
import noah7080 from '../src/data/comparisons/noah-70-vs-80.js'
import {DAILY_AD_GROUPS} from '../src/daily-ga4-ad-observation.js'
test('ROOMY and NOAH measure four existing purchase/insurance links only in new 52-pair cohort',()=>{
 const previous=reviewedPurchaseRoutePairs('voxy-roox-entry-48'),next=reviewedPurchaseRoutePairs('roomy-noah-entry-52')
 const added=[{source:'/cars/roomy.html',destination:'/used-car-estimate-repair-warranty-total.html'},{source:'/cars/roomy.html',destination:'/car-tax-insurance-maintenance-budget.html'},{source:'/noah-70-vs-80.html',destination:'/seven-seat-compact-vs-minivan-total-budget.html'},{source:'/noah-70-vs-80.html',destination:'/noah-80-used-check.html'}]
 assert.equal(next.length,52);assert.equal(new Set(next.map(x=>x.source)).size,30)
 assert.deepEqual(next.filter(x=>!previous.some(y=>x.source===y.source&&x.destination===y.destination)),added)
 const pinned=JSON.parse(readFileSync(new URL('../docs/operations/rakuten-pilot-pinned-public-paths-20261221.json',import.meta.url),'utf8'))
 const locks=JSON.parse(readFileSync(new URL('../docs/operations/seo-growth-27-lock-review-20261220.json',import.meta.url),'utf8')).lockReview.map(x=>x.path)
 assert.equal(pinned.paths.length,1018);assert.equal(locks.length,27)
 for(const x of added){
  const links=x.source==='/cars/roomy.html'?roomy.quickGuide.links:[...noah7080.purchaseLinks,...noah7080.links]
  assert.equal(links.filter(link=>link.href===x.destination).length,1)
  const partner=DAILY_AD_GROUPS.find(g=>g.paths.includes(x.destination))
  assert.equal(partner.partner,x.destination.includes('budget')?'a8_s00000000352007':'a8_s00000001263004')
  assert(!DAILY_AD_GROUPS.some(g=>g.paths.includes(x.source)))
  assert(pinned.paths.includes(x.source));assert(pinned.paths.includes(x.destination));assert(!locks.includes(x.source))
  assert.equal(details(anchor(x.destination+'?private=1#form'),x.source,origin).parameters.destination,x.destination)
  assert.equal(details(anchor(x.destination,true),x.source,origin),null)
 }
 // The NOAH 70 used guide has a sale-oriented partner, not matched to this purchase intent.
 assert.equal(details(anchor('/noah-70-used-check.html'),'/noah-70-vs-80.html',origin),null)
 assert.equal(details(anchor('https://px.a8.net/svt/ejp'),'/cars/roomy.html',origin),null)
})
