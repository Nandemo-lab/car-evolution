import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOwnershipCosts } from '../src/ownership-cost.js'
import { estimateAutoLoanYen } from '../src/auto-loan-estimate.js'
import { ownershipPaymentSummary, ownershipMonthlyAllowance } from '../src/ownership-payment-summary.js'

const offer = (key, downPaymentYen, loanMonths = '') => ({ key, economy: { cycle: 'WLTC', kmPerL: 20 },
  powertrain: 'ガソリン', purchaseYen: 2500000, downPaymentYen, annualRatePercent: 2, loanMonths, taxYen: 30000,
  insuranceYen: 60000, maintenanceYen: 40000, resaleYen: { 3: 1000000, 5: 700000, 10: 100000 } })
const compare = first => compareOwnershipCosts({ candidates: [first, offer('b', 2500000)],
  distanceKm: 10000, yenPerLitre: 170 }).rows[0].years

test('ownership comparison states the monthly repayment for each assumed payoff period', () => {
  const periods = compare(offer('a', 500000))
  assert.deepEqual(periods.map(period => period.loanMonths), [36, 60, 120])
  assert.equal(periods[0].monthlyPaymentYen, estimateAutoLoanYen({ principalYen: 2000000,
    annualRatePercent: 2, months: 36 }).regularPayment)
  assert.match(ownershipPaymentSummary(periods), /3年保有・36回返済なら月々約/)
  assert.match(ownershipPaymentSummary(periods), /10年保有・120回返済なら月々約/)
  assert.ok(periods[0].monthlyPaymentYen > periods[2].monthlyPaymentYen)
})

test('a fixed term is described once and an early sale still requires payoff of remaining debt', () => {
  const periods = compare(offer('a', 500000, 120))
  assert.deepEqual(periods.map(period => period.loanMonths), [120, 120, 120])
  assert.match(ownershipPaymentSummary(periods, '120'), /借入期間120か月：月々約.*借入期間中に売る場合の残債精算/)
  assert.ok(periods[0].remainingLoanYen > 0)
  assert.equal(periods[2].remainingLoanYen, 0)
  assert.throws(() => ownershipPaymentSummary(periods, '60'), /借入期間/)
  const paidOff = compare(offer('a', 500000, 24))
  assert.match(ownershipPaymentSummary(paidOff, '24'), /返済期間後はローン返済なし/)
})

test('cash purchase never receives a fictitious monthly loan payment', () => {
  const periods = compare(offer('a', 2500000))
  assert.deepEqual(periods.map(period => period.monthlyPaymentYen), [0, 0, 0])
  assert.equal(ownershipPaymentSummary(periods), '現金購入のためローン返済なし。')
})

test('monthly planning allowance adds annual running costs once to each repayment scenario', () => {
  const input = offer('a', 500000)
  const comparison = compareOwnershipCosts({ candidates: [input, offer('b', 2500000)],
    distanceKm: 10000, yenPerLitre: 170 })
  const row = comparison.rows[0]
  const runningMonthly = Math.ceil(row.annualYen / 12)
  const summary = ownershipMonthlyAllowance(row)
  assert.match(summary, new RegExp(`月割り約${runningMonthly.toLocaleString('ja-JP')}円`))
  for (const period of row.years) {
    assert.match(summary, new RegExp(`${period.year}年返済中は約${(runningMonthly + period.monthlyPaymentYen).toLocaleString('ja-JP')}円/月`))
  }
  const fixed = compareOwnershipCosts({ candidates: [{ ...input, loanMonths: 120, parkingYen: 120000 },
    { ...offer('b', 2500000, 120), parkingYen: 0 }], distanceKm: 10000, yenPerLitre: 170, includeParkingCost: true })
  assert.match(ownershipMonthlyAllowance(fixed.rows[0], 120), /返済中の月額備えは約.*完済後も車を保有する場合は/)
  assert.equal(Math.ceil(fixed.rows[0].annualYen / 12) - runningMonthly, 10000)
  const cash = compareOwnershipCosts({ candidates: [offer('a', 2500000), offer('b', 2500000)],
    distanceKm: 10000, yenPerLitre: 170 }).rows[0]
  assert.match(ownershipMonthlyAllowance(cash), /現金購入のため返済はありません/)
  assert.throws(() => ownershipMonthlyAllowance({ ...row, annualYen: '' }), /年間費用/)
})
