import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {managedCampaigns, approvedValuationPages, affiliateDestinations} from '../src/affiliate.js'
import {inspectManagedCampaign,selectManagedAffiliate} from '../src/managed-affiliate.js'
const receipt=JSON.parse(readFileSync(new URL('../docs/operations/a8-contract-reverification-20261224.json',import.meta.url)))
test('authenticated 64 submitted paths, fresh exact managed materials and strict 14-day window',()=>{
 const now=Date.parse(receipt.verifiedAt), until=Date.parse(receipt.reviewBy)
 assert.equal(until-now,14*86400000)
 let total=0
 for(const [key,r] of Object.entries(managedCampaigns)){
  const observed=receipt.programs[key]
  assert.equal(r.verifiedAt,receipt.verifiedAt)
  assert.equal(r.reviewBy,receipt.reviewBy)
  const record=inspectManagedCampaign(key,r,now)
  assert.equal(record.active,true)
  assert.equal(new URL(record.urls.pixel).hostname,observed.consolePixelHost)
  const expected=r.scope.paths.filter(path=>selectManagedAffiliate(path,{now})?.key===key)
  if(key==='valuation')expected.push(...approvedValuationPages())
  assert.deepEqual(expected.slice().sort(),observed.registeredPaths)
  assert.equal(inspectManagedCampaign(key,r,now-1).active,false)
  assert.equal(inspectManagedCampaign(key,r,until-1).active,true)
  assert.equal(inspectManagedCampaign(key,r,until).active,false)
  total+=expected.length
 }
 assert.equal(total,64)
 assert.equal(receipt.submission.after,4)
 assert.equal(receipt.rakuten.submitted,0)
 assert.equal(Object.hasOwn(managedCampaigns,'rakutenInspection'),false)
 assert.match(affiliateDestinations.valuation.creativeHtml,/www19\.a8\.net/)
})
