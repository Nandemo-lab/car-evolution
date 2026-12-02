import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOwnershipCosts } from '../src/ownership-cost.js'
import { estimateAutoLoanYen } from '../src/auto-loan-estimate.js'

const car = (key, kmPerL, extra = {}) => ({ key, economy: { cycle: 'WLTC', kmPerL }, purchaseYen: 2500000,
  downPaymentYen: 2500000, annualRatePercent: 0,
  taxYen: 30000, insuranceYen: 60000, maintenanceYen: 50000,
  resaleYen: { 3: 1200000, 5: 800000, 10: 200000 }, ...extra })

test('three, five and ten year costs use entered purchase, fuel, recurring costs and resale', () => {
  const result = compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  assert.equal(result.cycle, 'WLTC')
  assert.equal(result.rows[0].fuelYen, 85000)
  assert.deepEqual(result.rows[0].years.map(row => row.totalYen), [1975000, 2825000, 4550000])
  assert.equal(result.rows[1].years[0].totalYen, 2230000)
})

test('seven year comparison is opt-in, requires each resale amount, and uses an 84-month loan', () => {
  const loanCar = car('a', 20, { downPaymentYen: 500000, annualRatePercent: 2.5,
    resaleYen: { 3: 1200000, 5: 800000, 7: 500000, 10: 200000 } })
  const cashCar = car('b', 10, { resaleYen: { 3: 1200000, 5: 800000, 7: 500000, 10: 200000 } })
  const args = { candidates: [loanCar, cashCar], distanceKm: 10000, yenPerLitre: 170 }
  assert.deepEqual(compareOwnershipCosts(args).rows[0].years.map(row => row.year), [3, 5, 10])
  const result = compareOwnershipCosts({ ...args, includeSevenYear: true })
  assert.deepEqual(result.rows[0].years.map(row => row.year), [3, 5, 7, 10])
  const sevenYearLoan = result.rows[0].years[2]
  assert.equal(sevenYearLoan.loanInterestYen,
    estimateAutoLoanYen({ principalYen: 2000000, annualRatePercent: 2.5, months: 84 }).interest)
  assert.equal(sevenYearLoan.financeTotalYen, loanCar.purchaseYen + sevenYearLoan.loanInterestYen)
  assert.equal(sevenYearLoan.totalYen, 2500000 + sevenYearLoan.loanInterestYen + 225000 * 7 - 500000)
  assert.equal(result.rows[1].years[2].totalYen, 2500000 + 310000 * 7 - 500000)
  assert.throws(() => compareOwnershipCosts({ ...args, candidates: [loanCar, car('b', 10)], includeSevenYear: true }), /7年後の売却想定額/)
})

test('rejects missing purchase or resale instead of treating unknown costs as zero', () => {
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { purchaseYen: '' }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { resaleYen: { 3: 100 } }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
})

test('never ranks vehicles from incompatible fuel test cycles or unknown catalog economy', () => {
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { economy: { cycle: 'JC08', kmPerL: 10 } })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { economy: null })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'プラグインハイブリッド' })], distanceKm: 10000, yenPerLitre: 170 }))
})

test('financing adds interest once without counting the financed principal twice', () => {
  const result = compareOwnershipCosts({ candidates: [car('a', 20, { purchaseYen: 2500123, downPaymentYen: 500123, annualRatePercent: 2.5 }),
    car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  for (const period of result.rows[0].years) {
    assert.equal(period.financeTotalYen, 2500123 + period.loanInterestYen)
    assert.equal(period.totalYen, 2500123 + period.loanInterestYen + 225000 * period.year - period.resaleYen)
  }
  assert.ok(result.rows[0].years[2].loanInterestYen > result.rows[0].years[0].loanInterestYen)
  assert.equal(result.rows[1].years[0].loanInterestYen, 0)
})

test('missing head payment or interest rate is never inferred from purchase price', () => {
  for (const broken of [{ downPaymentYen: '' }, { annualRatePercent: '' }, { downPaymentYen: 2500001 }]) {
    assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, broken), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
  }
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('a', 20)], distanceKm: 10000, yenPerLitre: 170 }))
})
