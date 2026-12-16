import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { pathsFromSitemap, reviewInventory } from '../scripts/trend-affiliate-inventory.mjs'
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

test('future managed campaign state is not silently treated as approved legacy configuration',()=>{
  const pending=reviewInventory(sitemap,pin,{...source,managedCampaigns:{usedCarSearch:{state:'authorization-required'}}})
  assert.equal(pending.status,'pinned-configuration-match')
  assert.equal(pending.managed.usedCarSearch.state,'authorization-required')
  const expired=reviewInventory(sitemap,pin,{...source,managedCampaigns:{usedCarSearch:{state:'verified-active',reviewBy:'2025-01-01T00:00:00Z',expiresAt:null}}})
  assert.equal(expired.status,'configuration-review-required')
  assert.equal(expired.managed.usedCarSearch.state,'expired')
  const active=reviewInventory(sitemap,pin,{...source,managedCampaigns:{usedCarSearch:{state:'verified-active',reviewBy:'2099-01-01T00:00:00Z',expiresAt:null}}})
  assert.equal(active.status,'configuration-review-required')
  assert.equal(active.managed.usedCarSearch.state,'active-managed-scope-review-required')
  assert.equal(active.outboundAdvertisingRequests,0)
})
