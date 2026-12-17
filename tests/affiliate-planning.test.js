import assert from 'node:assert/strict'
import test from 'node:test'
import { reviewIntent, pathsFromSitemap, opportunityReport, revenueScenario, rewardScheduleAt } from '../src/affiliate-planning.js'
import { affiliateDestinations, isAuthenticA8Creative, vehicleDecisionHtml, approvedValuationPages, purchasePages, pendingValuationPages } from '../src/affiliate.js'

test('review classification never authorizes arbitrary or noncanonical pages', () => {
  assert.equal(reviewIntent('/cars/noah.html').status, 'existing-allowlist')
  assert.equal(reviewIntent('/cars/rav4.html'), null)
  assert.equal(reviewIntent('/noah-80-used-check.html').program, 'usedCarSearch')
  assert.equal(reviewIntent('/forester-sl-2025-premium-ex-vs-xbreak-ex-tire-cost.html').category, 'tire')
  assert.equal(reviewIntent('/car-insurance-deductible-compare.html').category, 'insurance')
  assert.equal(reviewIntent('/freed-gb5-used-check.html').status, 'pending-placement-review')
  assert.equal(reviewIntent('/foo.html?used=1'), null)
  assert.equal(reviewIntent('/privacy.html'), null)
  assert.equal(vehicleDecisionHtml(undefined, { pagePath: '/forester-sl-2025-premium-ex-vs-xbreak-ex-tire-cost.html' }), '')
})
test('review of candidate sitemap preserves the 6 live placement policy and distinguishes disabled legacy purchase renderer from managed scope', () => {
  const paths = [...approvedValuationPages(), ...new Set([...purchasePages,...pendingValuationPages]), '/privacy.html','/car-insurance-deductible-compare.html']
  const report = opportunityReport(paths,{now:Date.parse('2026-12-17T00:00:00Z')})
  assert.equal(report.existing.length, 6)
  assert.equal(report.knownPurchase.length, 48)
  assert.deepEqual(report.purchaseAndValuationOverlap.sort(), ['/n-box-jf1-used-check.html','/serena-c27-powertrain-used-check.html'])
  assert.equal(report.pendingValuationAll.length, 8)
  assert.equal(report.programs.valuation.renderingEnabled, true)
  assert.equal(report.programs.usedCarSearch.renderingEnabled, false)
  assert.equal(report.programs.valuation.currentContractVerified, false)
  assert.equal(report.managedInventory.totalEligible,60)
  assert.equal(report.managedInventory.usedCarSearch.length,48)
  assert.equal(report.managedInventory.valuation.length,6)
  assert.equal(opportunityReport(paths,{now:Date.parse('2026-12-30T23:09:00Z')}).managedInventory.totalEligible,6)
  assert.equal(report.publicationPerformed, false)
  assert.equal(report.outboundRequests, 0)
})
test('offline sitemap parser rejects duplicates, other origins, query, and missing content', () => {
  const wrap = urls => '<urlset>' + urls.map(url => '<url><loc>'+url+'</loc></url>').join('')+'</urlset>'
  assert.deepEqual(pathsFromSitemap(wrap(['https://carvista.jp/b.html','https://carvista.jp/a.html'])), ['/a.html','/b.html'])
  assert.throws(() => pathsFromSitemap(wrap(['https://example.test/a.html'])))
  assert.throws(() => pathsFromSitemap(wrap(['https://carvista.jp/a.html','https://carvista.jp/a.html'])))
  assert.throws(() => pathsFromSitemap(wrap(['https://carvista.jp/a.html?x=1'])))
  assert.throws(() => pathsFromSitemap(''))
})
test('revenue target estimates round up and cannot claim confirmed earnings', () => {
  const assumptions = { rewardYen: 3300, monthlyPV: 1609, eligibleShare: 0.25, clickRate: 0.03, confirmedRate: 0.03 }
  const s = revenueScenario(assumptions)
  assert.equal(s.requiredConfirmed, 10)
  assert.equal(s.requiredClicks, 334)
  assert.equal(s.requiredEligiblePV, 11134)
  assert.equal(s.requiredTotalPV, 44536)
  assert.equal(s.observedConfirmedYen, null)
  assert.equal(revenueScenario({...assumptions, rewardYen:2200}).requiredConfirmed,14)
  assert.throws(() => revenueScenario({...assumptions, clickRate:0}))
})
test('creative structure rejects foreign ports, hashes and duplicate or additional tracking query parameters', () => {
  const exact = affiliateDestinations.valuation.creativeHtml
  assert.ok(isAuthenticA8Creative(exact))
  for (const input of [
    exact.replace('px.a8.net/', 'px.a8.net:8443/'),
    exact.replace('www19.a8.net/', 'www19.a8.net:8443/'),
    exact.replace(/(a8mat=[^"]+)/, '$1#hidden'),
    exact.replace(/(a8mat=[^"]+)/, '$1&a8mat=twice'),
    exact.replace(/(a8mat=[^"]+)/, '$1&extra=unexpected')
  ]) assert.equal(isAuthenticA8Creative(input), false)
})

test('reviewed reward schedule distinguishes active campaign from base and actual earnings',()=>{
  const c=rewardScheduleAt('usedCarSearch',Date.parse('2026-12-17T00:00:00Z'))
  assert.equal(c.amountYen,2200)
  assert.equal(c.campaignApplied,true)
  assert.equal(c.observedOn,'2026-12-17')
  assert.equal(c.basis,'dated-program-schedule-not-earnings')
  assert.equal(rewardScheduleAt('usedCarSearch',Date.parse('2027-03-31T14:59:59Z')).amountYen,2200)
  assert.equal(rewardScheduleAt('usedCarSearch',Date.parse('2027-03-31T15:00:00Z')).amountYen,2100)
  assert.equal(rewardScheduleAt('valuation',Date.parse('2026-12-17T00:00:00Z')).amountYen,3300)
  assert.throws(()=>rewardScheduleAt('unknown'))
})

