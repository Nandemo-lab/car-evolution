import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { pathsFromSitemap, reviewInventory, affiliateSourceFiles } from '../scripts/trend-affiliate-inventory.mjs'
const sitemap='<urlset><url><loc>https://carvista.jp/a.html</loc></url><url><loc>https://carvista.jp/b.html</loc></url></urlset>'
const pin={sourceSha:'a'.repeat(40),publishedPathsSha256:createHash('sha256').update('/a.html\n/b.html\n').digest('hex'),
  urlCount:2,approvedValuationPaths:['/a.html'],approvedPurchasePaths:[]}
const source={affiliateDestinations:{valuation:{status:'approved',enabled:true,creativeHtml:'test'},usedCarSearch:{enabled:false}},affiliatePublication:{enabled:true},
  isAuthenticA8Creative:value=>value==='test',vehicleDecisionHtml:(_,p)=>p.pagePath==='/a.html'?'<p>PR・広告</p><div data-referral="valuation"></div>':''}
test('last approved source policy matches canonical sitemap without making an ad request',()=>{
  const result=reviewInventory(sitemap,pin,source)
  assert.equal(result.status,'pinned-configuration-match')
  assert.deepEqual(result.observed.valuation,['/a.html'])
  assert.equal(result.programs.usedCarSearch.configuredEnabled,false)
  assert.equal(result.currentContractVerified,false)
  assert.equal(result.outboundAdvertisingRequests,0)
})
test('same length but changed inventory must not be treated as live source evidence',()=>{
  const result=reviewInventory(sitemap.replace('/b.html','/c.html'),pin,source)
  assert.equal(result.status,'review-pin-update-required')
  assert.equal(result.observed,undefined)
})
test('duplicate ad, wrong placement or missing notice is detected by configuration inspection',()=>{
  const other={...source,vehicleDecisionHtml:()=>'<div data-referral="valuation"></div><div data-referral="usedCarSearch"></div>'}
  const result=reviewInventory(sitemap,pin,other)
  assert.equal(result.status,'configuration-review-required')
  assert.ok(result.errors.some(x=>x.includes('Duplicate placement')))
  assert.ok(result.errors.some(x=>x.includes('Missing PR')))
})
test('malformed, off-site, query and duplicate locs are rejected',()=>{
  for(const xml of ['',sitemap.replace('carvista.jp','example.test'),sitemap.replace('b.html','a.html'),sitemap.replace('b.html','b.html?a=1')]) assert.throws(()=>pathsFromSitemap(xml))
})

const confirmedAt='2026-12-17T10:00:00+09:00', reviewBy='2026-12-30T08:09:00+09:00'
const managedPin={...pin,confirmedAt,managedAffiliate:true,approvedPurchasePaths:['/b.html']}
const managed={managedCampaigns:{usedCarSearch:{reviewBy,expiresAt:null}},
  inspectManagedCampaign:(_,__,now)=>({state:now<Date.parse(reviewBy)?'verified-active':'expired',active:now<Date.parse(reviewBy)}),
  selectManagedAffiliate:(path,{now})=>path==='/b.html'&&now<Date.parse(reviewBy)?{key:'usedCarSearch'}:null,
  managedAffiliateHtml:(path,{now})=>path==='/b.html'&&now<Date.parse(reviewBy)?{html:'PR・広告 <div data-managed-program="usedCarSearch"></div>'}:null}
test('legacy and dynamic placements are checked at release time with zero outbound requests',()=>{
  const result=reviewInventory(sitemap,managedPin,source,managed,Date.parse(confirmedAt))
  assert.equal(result.status,'campaign-review-required') // Active now, but deadline precedes the next biweekly scan.
  assert.deepEqual(result.observed,{valuation:['/a.html'],usedCarSearch:['/b.html']})
  assert.deepEqual(result.effective,result.observed)
  assert.equal(result.outboundAdvertisingRequests,0)
  assert.throws(()=>reviewInventory(sitemap,managedPin,source),/Missing reviewed managed/)
})
test('expired or due-soon managed campaigns prompt review without treating the released scope as drift',()=>{
  const near=reviewInventory(sitemap,managedPin,source,managed,Date.parse(reviewBy)-86400000)
  assert.equal(near.status,'campaign-review-required')
  assert.equal(near.campaignReview.usedCarSearch.reviewDueSoon,true)
  const expired=reviewInventory(sitemap,managedPin,source,managed,Date.parse(reviewBy))
  assert.equal(expired.status,'campaign-review-required')
  assert.deepEqual(expired.observed.usedCarSearch,['/b.html'])
  assert.deepEqual(expired.effective.usedCarSearch,[])
})
test('managed and legacy overlap and missing managed PR are rejected',()=>{
  const other={...managed,selectManagedAffiliate:()=>({key:'usedCarSearch'}),managedAffiliateHtml:()=>({html:'<div data-managed-program="usedCarSearch"></div>'})}
  const result=reviewInventory(sitemap,managedPin,source,other,Date.parse(confirmedAt))
  assert.equal(result.status,'configuration-review-required')
  assert.ok(result.errors.some(x=>x.includes('Duplicate placement')))
  assert.ok(result.errors.some(x=>x.includes('Managed renderer or PR')))
})


test('pinned managed visibility uses the exact reviewed local import closure',()=>{
  assert.deepEqual(affiliateSourceFiles({}),['affiliate.js'])
  assert.deepEqual(affiliateSourceFiles({managedAffiliate:true}),['affiliate.js','managed-affiliate.js'])
  assert.deepEqual(affiliateSourceFiles({managedAffiliate:true,managedVisibility:true,extra:['../../secret']}),['affiliate.js','managed-affiliate.js','affiliate-link-visibility.js'])
  assert.throws(()=>affiliateSourceFiles({managedVisibility:true}),/requires managed/)
})

test('insurance adoption is explicit, matches pinned scope, and expires without concealing drift',()=>{
  const quote={...managed,managedCampaigns:{insuranceQuote:{reviewBy,expiresAt:null}},
    selectManagedAffiliate:(path,opts)=>managed.selectManagedAffiliate(path,opts)?{key:'insuranceQuote'}:null,
    managedAffiliateHtml:(path,opts)=>managed.managedAffiliateHtml(path,opts)?{html:'PR・広告 <div data-managed-program="insuranceQuote"></div>'}:null}
  const p={...managedPin,approvedPurchasePaths:[],approvedInsurancePaths:['/b.html']}
  const valid=reviewInventory(sitemap,p,source,quote,Date.parse(confirmedAt))
  assert.equal(valid.status,'campaign-review-required')
  assert.deepEqual(valid.observed.insuranceQuote,['/b.html'])
  assert.deepEqual(valid.effective.insuranceQuote,['/b.html'])
  const expired=reviewInventory(sitemap,p,source,quote,Date.parse(reviewBy))
  assert.equal(expired.status,'campaign-review-required')
  assert.deepEqual(expired.observed.insuranceQuote,['/b.html'])
  assert.deepEqual(expired.effective.insuranceQuote,[])
  const missing=reviewInventory(sitemap,{...managedPin,approvedPurchasePaths:[]},source,quote,Date.parse(confirmedAt))
  assert.equal(missing.status,'configuration-review-required')
  assert(missing.errors.some(e=>e.includes('Unknown referral')))
  const wrong=reviewInventory(sitemap,{...p,approvedInsurancePaths:[]},source,quote,Date.parse(confirmedAt))
  assert.equal(wrong.status,'configuration-review-required')
  assert(wrong.errors.some(e=>e.includes('Insurance placement inventory differs')))
  assert.throws(()=>reviewInventory(sitemap,{...pin,approvedInsurancePaths:['/b.html']},source),/Invalid owner-confirmed insurance/)
})
