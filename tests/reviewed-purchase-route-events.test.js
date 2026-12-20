import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reviewedPurchaseRouteClickDetails as details} from '../src/reviewed-purchase-route-events.js'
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
