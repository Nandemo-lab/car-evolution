import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOwnershipCosts } from '../src/ownership-cost.js'
import { estimateAutoLoanYen, loanPositionAtMonth } from '../src/auto-loan-estimate.js'

const car = (key, kmPerL, extra = {}) => ({ key, economy: { cycle: 'WLTC', kmPerL }, purchaseYen: 2500000,
  powertrain: 'ガソリン', downPaymentYen: 2500000, annualRatePercent: 0,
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

test('a three-year plan does not invent five or ten-year resale quotes', () => {
  const candidates = [car('a', 20, { resaleYen: { 3: 1200000 } }),
    car('b', 10, { resaleYen: { 3: 800000 } })]
  const args = { candidates, distanceKm: 10000, yenPerLitre: 170, periodYears: [3] }
  const estimate = compareOwnershipCosts(args)
  assert.deepEqual(estimate.rows.map(row => row.years.map(period => period.year)), [[3], [3]])
  assert.equal(estimate.rows[0].years[0].resaleYen, 1200000)
  assert.throws(() => compareOwnershipCosts({ ...args, periodYears: [3, 5] }), /5年後の売却想定額/)
  for (const periodYears of [[], [5, 3], [3, 3], [2], [3, 15]]) {
    assert.throws(() => compareOwnershipCosts({ ...args, periodYears }), /保有期間/)
  }
})

test('an entered resale above purchase price is not discarded or capped', () => {
  const estimate = compareOwnershipCosts({ candidates: [car('a', 20, { purchaseYen: 1000000,
    downPaymentYen: 1000000, resaleYen: { 3: 2000000 } }), car('b', 10, { resaleYen: { 3: 500000 } })],
  distanceKm: 1, yenPerLitre: 1, periodYears: [3] })
  assert.equal(estimate.rows[0].years[0].resaleYen, 2000000)
  assert.equal(estimate.rows[0].years[0].totalYen, -580000)
})

test('rejects missing purchase or resale instead of treating unknown costs as zero', () => {
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { purchaseYen: '' }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { resaleYen: { 3: 100 } }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
})

test('whitespace in a required quote never becomes an explicit zero', () => {
  const args = { candidates: [car('a', 20), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }
  for (const broken of [{ downPaymentYen: '   ' }, { taxYen: '  ' },
    { resaleYen: { 3: ' ', 5: 800000, 10: 200000 } },
    { downPaymentYen: 500000, annualRatePercent: '  ' }]) {
    assert.throws(() => compareOwnershipCosts({ ...args, candidates: [car('a', 20, broken), car('b', 10)] }), RangeError)
  }
  assert.doesNotThrow(() => compareOwnershipCosts({ ...args, candidates: [car('a', 20, { taxYen: '0' }), car('b', 10)] }))
})

test('never ranks vehicles from incompatible fuel test cycles or unknown catalog economy', () => {
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { economy: { cycle: 'JC08', kmPerL: 10 } })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { economy: null })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'プラグインハイブリッド' })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'PHV' })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'SH-VPTS SKYACTIV-D（軽油）' })], distanceKm: 10000, yenPerLitre: 170 }), /ディーゼル車/)
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'FA20 直噴ターボガソリン（無鉛プレミアム）' })], distanceKm: 10000, yenPerLitre: 170 }), /プレミアムガソリン指定/)
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: '1.6L 直噴ターボ' })], distanceKm: 10000, yenPerLitre: 170 }), /燃料種が明示されていません/)
  assert.doesNotThrow(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: 'SPORT HYBRID i-MMD' })], distanceKm: 10000, yenPerLitre: 170 }))
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('b', 10, { powertrain: undefined })], distanceKm: 10000, yenPerLitre: 170 }), /動力方式未確認/)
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

test('a fixed loan term counts only accrued interest and settles the outstanding balance at an early sale', () => {
  const input = car('a', 20, { downPaymentYen: 500000, annualRatePercent: 2.5, loanMonths: 120 })
  const result = compareOwnershipCosts({ candidates: [input, car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  const [three, five, ten] = result.rows[0].years
  assert.ok(three.remainingLoanYen > five.remainingLoanYen)
  assert.ok(five.remainingLoanYen > 0)
  assert.equal(three.saleCashGapYen, Math.max(0, three.remainingLoanYen - input.resaleYen[3]))
  assert.equal(ten.remainingLoanYen, 0)
  assert.equal(ten.loanInterestYen, estimateAutoLoanYen({ principalYen: 2000000, annualRatePercent: 2.5, months: 120 }).interest)
  for (const period of result.rows[0].years) {
    assert.equal(period.financeTotalYen, input.purchaseYen + period.loanInterestYen)
    assert.equal(period.totalYen, input.purchaseYen + period.loanInterestYen + 225000 * period.year - period.resaleYen)
  }
  assert.ok(three.loanInterestYen < ten.loanInterestYen)
})

test('a low resale quote exposes the extra cash needed to settle debt at sale', () => {
  const input = car('a', 20, { downPaymentYen: 500000, annualRatePercent: 2.5, loanMonths: 120,
    resaleYen: { 3: 100000, 5: 400000, 10: 200000 } })
  const result = compareOwnershipCosts({ candidates: [input, car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  const [three, five, ten] = result.rows[0].years
  assert.ok(three.saleCashGapYen > 0)
  assert.equal(three.saleCashGapYen + three.resaleYen, three.remainingLoanYen)
  assert.equal(five.saleCashGapYen, Math.max(0, five.remainingLoanYen - 400000))
  assert.equal(ten.saleCashGapYen, 0)
  assert.equal(result.rows[1].years[0].saleCashGapYen, 0, 'cash purchase has no loan shortfall')
})

test('a shorter entered loan ends before sale and does not accrue interest afterwards', () => {
  const result = compareOwnershipCosts({ candidates: [car('a', 20, { downPaymentYen: 500000, annualRatePercent: 2.5, loanMonths: 24 }),
    car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  assert.deepEqual(new Set(result.rows[0].years.map(period => period.loanInterestYen)),
    new Set([estimateAutoLoanYen({ principalYen: 2000000, annualRatePercent: 2.5, months: 24 }).interest]))
  assert.deepEqual(result.rows[0].years.map(period => period.remainingLoanYen), [0, 0, 0])
  for (const bad of ['0', '181', '12.5', '-1']) assert.throws(() => compareOwnershipCosts({
    candidates: [car('a', 20, { loanMonths: bad }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }), /借入期間/)
})

test('loan payoff follows the same yen rounding as the loan estimate and never counts future interest', () => {
  const full = estimateAutoLoanYen({ principalYen: 2000001, annualRatePercent: 3.1, months: 120 })
  const halfway = loanPositionAtMonth({ principalYen: 2000001, annualRatePercent: 3.1, months: 120, elapsedMonths: 36 })
  assert.equal(halfway.paidYen + halfway.balanceYen, 2000001 + halfway.interestYen)
  assert.ok(halfway.interestYen < full.interest)
  assert.equal(loanPositionAtMonth({ principalYen: 2000001, annualRatePercent: 3.1, months: 120, elapsedMonths: 120 }).paidYen, full.total)
})

test('missing head payment or interest rate is never inferred from purchase price', () => {
  for (const broken of [{ downPaymentYen: '' }, { downPaymentYen: 2500001 }]) {
    assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, broken), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }))
  }
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { downPaymentYen: 500000, annualRatePercent: '' }), car('b', 10)], distanceKm: 10000, yenPerLitre: 170 }), /固定年利/)
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20), car('a', 20)], distanceKm: 10000, yenPerLitre: 170 }))
})

test('cash purchases need no invented interest rate, while explicit invalid rates still fail', () => {
  const cash = car('a', 20, { annualRatePercent: '' })
  const financed = car('b', 10, { downPaymentYen: 500000, annualRatePercent: 2.5 })
  const result = compareOwnershipCosts({ candidates: [cash, financed], distanceKm: 10000, yenPerLitre: 170 })
  assert.deepEqual(result.rows[0].years.map(period => period.loanInterestYen), [0, 0, 0])
  assert.deepEqual(result.rows[0].years.map(period => period.loanMonths), [0, 0, 0])
  assert.ok(result.rows[1].years[0].loanInterestYen > 0)
  assert.throws(() => compareOwnershipCosts({ candidates: [car('a', 20, { annualRatePercent: 31 }), financed], distanceKm: 10000, yenPerLitre: 170 }), /固定年利/)
})

test('a financed ownership plan keeps a quoted three-decimal annual rate', () => {
  const financed = car('a', 20, { downPaymentYen: 500000, annualRatePercent: 1.325, loanMonths: 60 })
  const result = compareOwnershipCosts({ candidates: [financed, car('b', 10)], distanceKm: 10000, yenPerLitre: 170 })
  assert.equal(result.rows[0].years[1].loanInterestYen,
    estimateAutoLoanYen({ principalYen: 2000000, annualRatePercent: 1.325, months: 60 }).interest)
})

test('parking cost enters each ownership period only when explicitly enabled for every candidate', () => {
  const first = car('a', 20, { parkingYen: 120000 })
  const second = car('b', 10, { parkingYen: 180000 })
  const args = { candidates: [first, second], distanceKm: 10000, yenPerLitre: 170 }
  const excluded = compareOwnershipCosts(args)
  const included = compareOwnershipCosts({ ...args, includeParkingCost: true })
  assert.equal(excluded.rows[0].parkingYen, null, 'an unselected parking assumption is not silently included')
  assert.equal(included.rows[0].parkingYen, 120000)
  assert.equal(included.rows[1].parkingYen, 180000)
  for (const [index, amount] of [120000, 180000].entries()) {
    assert.equal(included.rows[index].annualYen - excluded.rows[index].annualYen, amount)
    for (const [period, baseline] of included.rows[index].years.map((row, i) => [row, excluded.rows[index].years[i]])) {
      assert.equal(period.totalYen - baseline.totalYen, amount * period.year)
    }
  }
  assert.throws(() => compareOwnershipCosts({ ...args, includeParkingCost: true,
    candidates: [first, car('b', 10)] }), /駐車場代/)
  assert.throws(() => compareOwnershipCosts({ ...args, includeParkingCost: true,
    candidates: [first, car('b', 10, { parkingYen: '' })] }), /駐車場代/)
  assert.equal(compareOwnershipCosts({ ...args, includeParkingCost: true,
    candidates: [first, car('b', 10, { parkingYen: 0 })] }).rows[1].parkingYen, 0)
})
