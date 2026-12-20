import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {managedCampaigns} from '../src/affiliate.js'
import {inspectManagedCampaign, selectManagedAffiliate, managedAffiliateHtml, managedAffiliateClickDetails} from '../src/managed-affiliate.js'
import {summarizeMonthlyKpi} from '../src/monetization-kpi.js'
const doc=JSON.parse(readFileSync(new URL('../docs/operations/rakuten-car-inspection-pilot-20261220.json',import.meta.url),'utf8'))
const record=doc.proposedRecord, path=doc.proposedPilotPath, now=Date.parse('2026-12-21T00:00:00Z')
const opts={now,campaigns:{...managedCampaigns,inspectionQuote:record}}
test('default 64 placement inventory untouched; verified material is not active by default',()=>{
 assert.equal(doc.productionEnabled,false);assert.equal(doc.candidateActivation,false)
 assert.equal(managedCampaigns.inspectionQuote,undefined)
 assert.equal(selectManagedAffiliate(path,{now}),null)
 const existing=[...new Set(Object.values(managedCampaigns).flatMap(c=>c.scope.paths))].map(pagePath=>selectManagedAffiliate(pagePath,{now})).filter(Boolean)
 assert.deepEqual(['usedCarSearch','valuation','insuranceQuote'].map(k=>existing.filter(o=>o.key===k).length),[48,6,4])
 assert.equal(doc.payoutJpy,750)
})
test('proposed explicit scope and exact approved 002 tag validate only as opt-in fixture',()=>{
 const chosen=selectManagedAffiliate(path,opts)
 assert.equal(chosen.key,'inspectionQuote');assert.equal(chosen.creative,doc.creativeHtml)
 assert.ok(managedAffiliateHtml(path,opts).html.includes(doc.creativeHtml))
 assert.equal(selectManagedAffiliate('/choose-two-vehicles.html',opts),null)
 assert.equal(selectManagedAffiliate('/inspection-before-replacement-repair-or-sell.html',opts).key,'valuation')
 assert.equal(selectManagedAffiliate('/car-tax-insurance-maintenance-budget.html',opts).key,'insuranceQuote')
 for(const patch of [{partner:'wrong'},{creativeHtml:record.creativeHtml.replace('www12','www19')},{scope:{paths:['/cars/noah.html'],autoIntents:[]}},{scope:{paths:[path],autoIntents:['inspection-check']}}]) assert.equal(inspectManagedCampaign('inspectionQuote',{...record,...patch},now).active,false)
 assert.equal(selectManagedAffiliate(path,{...opts,now:Date.parse(record.reviewBy)}),null)
 assert.equal(selectManagedAffiliate(path,{...opts,publicationEnabled:false}),null)
})
test('exact click event dimensions only, no requests or private data',()=>{
 const offer=selectManagedAffiliate(path,opts)
 const anchor={href:offer.urls.link,closest:()=>anchor}, wrapper={contains:()=>true,querySelector:()=>({src:offer.urls.pixel}),dataset:{managedProgram:offer.key,offer:offer.spec.offer,partner:offer.partner,placement:offer.spec.placement,slot:offer.slot}}
 const click=managedAffiliateClickDetails(wrapper,anchor,path,opts)
 assert.equal(click.name,'click_vehicle_inspection_quote')
 assert.doesNotMatch(JSON.stringify(click),/a8mat|https:\/\//)
 const row={partner:offer.partner,event:click.name,pagePath:path,slot:offer.slot,device:'mobile',clicks:1}
 const base={period:'2026-12',site:'carvista.jp',ga4AffiliateRows:[row],ga4ExportComplete:true}
 assert.doesNotThrow(()=>summarizeMonthlyKpi(base))
 for(const patch of [{partner:'a8_wrong'},{pagePath:'/cars/noah.html'},{slot:'car-before-back-home'},{event:'click_used_car_search'}]) assert.throws(()=>summarizeMonthlyKpi({...base,ga4AffiliateRows:[{...row,...patch}]}),/Invalid inspection quote attribution/)
})
