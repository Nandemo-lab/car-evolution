import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { compareOwnershipCosts } from '../src/ownership-cost.js'

test('every generated ownership guide reflects the fixed-duration and parking inputs', () => {
  const guides = [...buyerDecisionGuides, ...carCostRound3Guides]
  assert.equal(guides.length, 26)
  for (const {slug} of guides) {
    const html = readFileSync(new URL('../'+slug+'.html', import.meta.url), 'utf8')
    for (const phrase of ['借入期間を空欄にすると保有期間と同じ', '1〜180か月の指定期間', '途中売却時は残債も総費用に含めます', '駐車場代を含める場合は全候補に入力']) assert.ok(html.includes(phrase), slug+': '+phrase)
    assert.ok(!html.includes('ローンは保有期間と同じ'), slug)
  }
  const guide = guides.find(g => g.slug === 'car-loan-three-five-ten-year-ownership')
  assert.ok(guide.scenario.includes('60か月と入力'))
  assert.ok(!guide.scenario.includes('36回完済した仮定'))
})

test('three-year sale under a fixed 60-month loan reports remaining principal, unlike empty-duration planning', () => {
  const common = { economy: { cycle: 'WLTC', kmPerL: 20 }, powertrain: 'ガソリン',
    purchaseYen: 3100000, downPaymentYen: 600000, annualRatePercent: 3, taxYen: 30000,
    insuranceYen: 60000, maintenanceYen: 50000, parkingYen: 120000, resaleYen: {3: 800000} }
  const opts = { distanceKm: 10000, yenPerLitre: 180, periodYears: [3], includeParkingCost: true }
  const result = compareOwnershipCosts({ ...opts, candidates: [{...common,key:'fixed',loanMonths:60},{...common,key:'default',loanMonths:''}] })
  const fixed = result.rows[0].years[0], same = result.rows[1].years[0]
  assert.equal(fixed.loanMonths, 60)
  assert.ok(fixed.remainingLoanYen > 0)
  assert.equal(same.loanMonths, 36)
  assert.equal(same.remainingLoanYen, 0)
  assert.equal(fixed.saleCashGapYen, Math.max(0, fixed.remainingLoanYen - 800000))
  assert.equal(result.rows[0].parkingYen, 120000)
})
