import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { accessoryReviewRegistry, accessoryReviewReport, reviewAccessoryCandidate } from '../src/accessory-fitment-review.js'
import { opportunityReport } from '../src/affiliate-planning.js'

const now = Date.parse('2026-12-17T06:00:00Z')
const checkedAt = '2026-12-17T01:00:00Z'
const allPaths = [...new Set(accessoryReviewRegistry.map(row => row.path))]
const row = accessoryReviewRegistry.find(row => row.category === 'floor-mat')
const generateFixture = () => {
  // Synthetic unit-test record, not a real product, account, or vehicle match.
  const vehicle = {model:'fixture model', modelCode:'fixture type', productionMonth:'2026-01', grade:'fixture grade', drivetrain:'fixture drive', equipment:'fixture options'}
  return {
    path:row.path, category:row.category, vehicle,
    fitment:{manufacturer:'fixture manufacturer', partNumber:'TEST-PART', vehicle:{...vehicle},
      scopeReview:'editor-confirmed-exact-page-context', sourceKind:'manufacturer-fitment-table',
      sourceUrl:'https://manufacturer.example/fixture', evidenceId:'fixture-test', reviewedAt:checkedAt,
      checks:Object.fromEntries(row.requiredChecks.map(check=>[check,'reviewed']))},
    account:{provider:'rakuten', site:'https://carvista.jp/', status:'registered-active', termsReviewed:true,
      allowedCategories:['floor-mat'], evidenceId:'fixture-test', reviewedAt:checkedAt},
  }
}

test('every editorial source is present in the actual repository article and each page/category pair is unique', () => {
  const pairs = accessoryReviewRegistry.map(row=>row.path+':'+row.category)
  assert.equal(new Set(pairs).size, pairs.length)
  for (const row of accessoryReviewRegistry) {
    const html = readFileSync(new URL('..'+row.path, import.meta.url),'utf8')
    for (const url of row.vehicleSources) assert.ok(html.includes('href="'+url+'"'), row.path+': '+url)
    assert.ok(row.requiredChecks.length >= 3)
  }
})
test('current registry uses reviewed pages only and explicitly holds all unapproved products', () => {
  const report = accessoryReviewReport([...allPaths,'/privacy.html','/unexamined-tire.html'])
  assert.equal(report.reviewedPageCount,11)
  assert.equal(report.reviewedCategoryCount,7)
  assert.equal(report.rows.length,14)
  assert.equal(report.categoryCounts.tire,3)
  assert.equal(report.categoryCounts['floor-mat'],4)
  assert.equal(report.categoryCounts['child-seat'],2)
  assert.equal(report.verifiedProductCount,0)
  assert.equal(report.publicationAllowed,false)
  assert.equal(report.outboundRequests,0)
  assert.deepEqual(report.providerAccountStatus,{amazon:'unverified',rakuten:'unverified'})
  assert.equal(accessoryReviewReport(['/privacy.html']).reviewedPageCount,0)
  assert.throws(()=>accessoryReviewReport([allPaths[0],allPaths[0]]))
  assert.deepEqual(opportunityReport(allPaths,{now}).accessoryReview,accessoryReviewReport(allPaths))
})
test('even a complete synthetic record requires manual creative review and cannot publish',()=>{
  const result = reviewAccessoryCandidate(generateFixture(),{now})
  assert.equal(result.status,'ready-for-manual-creative-review')
  assert.deepEqual(result.blockers,[])
  assert.equal(result.publicationAllowed,false)
  assert.equal(result.outboundRequests,0)
})
test('missing, unreviewed, mismatched, stale, unregistered or tracker evidence fails closed',()=>{
  const changes = [
    r=>r.path='/privacy.html',
    r=>r.category='battery',
    r=>r.vehicle.modelCode='wrong-code',
    r=>r.vehicle.productionMonth='2026-00',
    r=>delete r.vehicle.equipment,
    r=>delete r.fitment.partNumber,
    r=>r.fitment.scopeReview='unconfirmed',
    r=>r.fitment.sourceKind='marketplace-listing',
    r=>r.fitment.sourceUrl='https://www.amazon.co.jp/dp/example',
    r=>r.fitment.sourceUrl='https://px.a8.net/svt/ejp',
    r=>r.fitment.sourceUrl='https://manufacturer.example/fixture?tag=affiliate',
    r=>r.fitment.sourceUrl='https://user:password@manufacturer.example/fixture',
    r=>delete r.fitment.checks['pedal-clearance'],
    r=>r.fitment.reviewedAt='2026-12-17T06:00:01Z',
    r=>r.fitment.reviewedAt='2026-12-03T06:00:00Z',
    r=>r.fitment.reviewedAt='2026-11-31T00:00:00Z',
    r=>r.account.status='application-pending',
    r=>r.account.site='https://other.example/',
    r=>r.account.provider='unknown',
    r=>r.account.termsReviewed=false,
    r=>r.account.allowedCategories=['tire'],
    r=>r.account.allowedCategories='floor-mat',
    r=>r.account.reviewedAt='2026-12-01T00:00:00Z',
  ]
  for(const change of changes) {
    const record=generateFixture()
    change(record)
    const result=reviewAccessoryCandidate(record,{now})
    assert.equal(result.status,'blocked',String(change))
    assert.equal(result.publicationAllowed,false)
    assert.ok(result.blockers.length)
  }
  assert.equal(reviewAccessoryCandidate(null,{now}).status,'blocked')
})
