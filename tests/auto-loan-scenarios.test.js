import test from 'node:test'
import assert from 'node:assert/strict'
import { compareAutoLoanTerms, compareAutoLoanPrincipalTerms, loanInputMode, loanSaleSnapshot, assessLoanPaymentCap } from '../src/auto-loan-scenarios.js'
import { estimateAutoLoan, estimateAutoLoanYen } from '../src/auto-loan-estimate.js'
import { readFileSync } from 'node:fs'

test('an orphaned saved down payment cannot disable principal-only estimation', () => {
  assert.equal(loanInputMode({ purchaseMan: '', downMan: '50.0123' }), 'principal')
  assert.equal(loanInputMode({ purchaseMan: '250.0123', downMan: '50.0123' }), 'purchase')
  assert.equal(loanInputMode({ purchaseMan: undefined, downMan: '50' }), 'principal')
})

test('same actual borrowed principal yields 3/5/10 year monthly payment and total interest', () => {
  const { principalMan, terms } = compareAutoLoanTerms({ purchaseMan: 250, downMan: 100, annualRatePercent: 2 })
  assert.equal(principalMan, 150)
  assert.deepEqual(terms.map(item => item.months), [36, 60, 120])
  assert.ok(terms[0].regularPayment > terms[1].regularPayment)
  assert.ok(terms[2].interest > terms[1].interest && terms[1].interest > terms[0].interest)
})

test('monthly household ceiling checks the largest installment, including the final yen adjustment', () => {
  const schedule = { regularPayment: 40000, finalPayment: 40003 }
  assert.deepEqual(assessLoanPaymentCap(schedule, '40001'), { capYen: 40001, requiredMonthlyYen: 40003, shortfallYen: 2 })
  assert.equal(assessLoanPaymentCap(schedule, '40003').shortfallYen, 0)
  assert.equal(assessLoanPaymentCap(schedule, ''), null)
  for (const raw of ['-1', '10.5', '100000001']) assert.throws(() => assessLoanPaymentCap(schedule, raw), RangeError)
})

test('unknown or excessive down payment does not silently become a zero loan', () => {
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: '', downMan: 0, annualRatePercent: 2 }))
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: 250, downMan: 250, annualRatePercent: 2 }))
})

test('a session purchase price in exact yen retains all digits through loan comparison', () => {
  const result = compareAutoLoanTerms({ purchaseMan: '250.0123', downMan: '50.0123', annualRatePercent: '2.5' })
  assert.equal(result.principalYen, 2000000)
  assert.equal(result.terms[0].total - result.terms[0].interest, 2000000)
  const odd = compareAutoLoanTerms({ purchaseMan: '250.0123', downMan: '50', annualRatePercent: '2.5' })
  assert.equal(odd.principalYen, 2000123)
  assert.equal(odd.terms[1].total - odd.terms[1].interest, 2000123)
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: '250.01234', downMan: '50', annualRatePercent: '2.5' }))
})

test('an actual principal alone compares repayment durations without inventing a purchase total', () => {
  const fromPrincipal = compareAutoLoanPrincipalTerms({ principalMan: '150', annualRatePercent: '2' })
  const fromPurchase = compareAutoLoanTerms({ purchaseMan: '250', downMan: '100', annualRatePercent: '2' })
  assert.equal(fromPrincipal.principalYen, 1500000)
  assert.deepEqual(fromPrincipal.terms, fromPurchase.terms)
  assert.deepEqual(fromPrincipal.terms.map(term => term.months), [36, 60, 120])
  assert.ok(fromPrincipal.terms[0].regularPayment > fromPrincipal.terms[2].regularPayment)
  assert.ok(fromPrincipal.terms[0].interest < fromPrincipal.terms[2].interest)
})

test('principal-only comparisons reject blank, sub-yen, and invalid rates', () => {
  for (const principalMan of ['', '0', '0.00001', '10000.1']) {
    assert.throws(() => compareAutoLoanPrincipalTerms({ principalMan, annualRatePercent: '2' }), RangeError)
  }
  assert.throws(() => compareAutoLoanPrincipalTerms({ principalMan: '100', annualRatePercent: '' }), RangeError)
})

test('an impossible reference duration does not erase a valid selected loan estimate', () => {
  const selected = estimateAutoLoan({ principalMan: '0.1', annualRatePercent: '0', months: '36' })
  assert.equal(selected.total, 1000)
  const principal = compareAutoLoanPrincipalTerms({ principalMan: '0.1', annualRatePercent: '0' })
  assert.deepEqual(principal.terms.map(item => item.months), [36, 120])
  assert.deepEqual(principal.unavailableMonths, [60])
  const purchase = compareAutoLoanTerms({ purchaseMan: '0.2', downMan: '0.1', annualRatePercent: '0' })
  assert.deepEqual(purchase.terms, principal.terms)
  assert.deepEqual(purchase.unavailableMonths, [60])
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: '0.2', downMan: '0.1', annualRatePercent: '' }), /年利/)
})

test('a quoted rate with three decimal places can be entered without changing its value', () => {
  const form = readFileSync(new URL('../used-car-estimate-compare.html', import.meta.url), 'utf8')
  assert.match(form, /name="annualRatePercent"[^>]*min="0"[^>]*max="30"[^>]*step="any"/)
  const estimate = estimateAutoLoan({ principalMan: '150', annualRatePercent: '1.325', months: '60' })
  assert.ok(estimate.interest > 0)
  assert.deepEqual(compareAutoLoanPrincipalTerms({ principalMan: '150', annualRatePercent: '1.325' }).terms.map(term => term.months), [36, 60, 120])
})

test('an early sale settles only remaining principal and interest paid by that month', () => {
  const input = { principalYen: 2000001, annualRatePercent: 2.5, months: 120 }
  const full = estimateAutoLoanYen(input)
  const early = loanSaleSnapshot({ ...input, saleAfterMonths: '36' })
  assert.equal(early.elapsedMonths, 36)
  assert.ok(early.balanceYen > 0)
  assert.equal(early.paidYen + early.balanceYen, input.principalYen + early.interestYen)
  assert.ok(early.interestYen < full.interest)
  const afterMaturity = loanSaleSnapshot({ ...input, saleAfterMonths: 144 })
  assert.equal(afterMaturity.balanceYen, 0)
  assert.equal(afterMaturity.interestYen, full.interest)
  assert.equal(loanSaleSnapshot({ ...input, saleAfterMonths: '' }), null)
  for (const saleAfterMonths of ['0', '181', '12.5', 'abc']) {
    assert.throws(() => loanSaleSnapshot({ ...input, saleAfterMonths }), /売却時点/)
  }
})

test('an entered sale quote exposes either the extra cash needed or the cash left after payoff', () => {
  const input = { principalYen: 2000001, annualRatePercent: 2.5, months: 120, saleAfterMonths: '36' }
  const position = loanSaleSnapshot(input)
  const short = loanSaleSnapshot({ ...input, salePriceMan: '50.0001' })
  assert.equal(short.salePriceYen, 500001)
  assert.equal(short.settlementShortfallYen, Math.max(0, position.balanceYen - 500001))
  assert.equal(short.saleProceedsAfterLoanYen, 0)

  const enough = loanSaleSnapshot({ ...input, salePriceMan: '250.0001' })
  assert.equal(enough.salePriceYen, 2500001)
  assert.equal(enough.settlementShortfallYen, 0)
  assert.equal(enough.saleProceedsAfterLoanYen, 2500001 - position.balanceYen)

  assert.equal(loanSaleSnapshot({ ...input, salePriceMan: '' }).salePriceYen, undefined,
    'omitting the optional quote keeps the existing sale-position result shape')
  assert.throws(() => loanSaleSnapshot({ ...input, salePriceMan: '0.00001' }), /売却想定額/)
  assert.throws(() => loanSaleSnapshot({ ...input, salePriceMan: '-1' }), /売却想定額/)
  assert.throws(() => loanSaleSnapshot({ ...input, salePriceMan: false }), /売却想定額/)
  assert.throws(() => loanSaleSnapshot({ ...input, saleAfterMonths: '', salePriceMan: '100' }), /売却時点/)

  const page = readFileSync(new URL('../src/used-car-estimate-compare-page.js', import.meta.url), 'utf8')
  assert.match(page, /name="salePriceMan"[^>]*min="0"[^>]*max="10000"[^>]*step="0\.0001"/)
  assert.match(page, /salePriceMan: values\.salePriceMan/)
  assert.match(page, /settlementShortfallYen/)
  assert.match(page, /saleProceedsAfterLoanYen/)
})

test('a confirmed early-payoff fee is separated from principal and included once in sale settlement', () => {
  const input = { principalYen: 2000001, annualRatePercent: 2.5, months: 120, saleAfterMonths: '36' }
  const withoutFee = loanSaleSnapshot({ ...input, salePriceMan: '150' })
  const withFee = loanSaleSnapshot({ ...input, salePriceMan: '150', payoffFeeMan: '1.2345' })
  assert.equal(withFee.payoffFeeYen, 12345)
  assert.equal(withFee.totalPayoffYen, withoutFee.balanceYen + 12345)
  assert.equal(withFee.settlementShortfallYen, Math.max(0, withFee.totalPayoffYen - 1500000))
  assert.equal(withFee.saleProceedsAfterLoanYen, Math.max(0, 1500000 - withFee.totalPayoffYen))

  const noQuote = loanSaleSnapshot({ ...input, payoffFeeMan: '1.2345' })
  assert.equal(noQuote.totalPayoffYen, noQuote.balanceYen + 12345)
  assert.equal(noQuote.salePriceYen, undefined)
  assert.throws(() => loanSaleSnapshot({ ...input, payoffFeeMan: '0.00001' }), /一括返済費用/)
  assert.throws(() => loanSaleSnapshot({ ...input, payoffFeeMan: '-1' }), /一括返済費用/)
  assert.throws(() => loanSaleSnapshot({ ...input, saleAfterMonths: '', payoffFeeMan: '1' }), /売却時点/)

  const page = readFileSync(new URL('../src/used-car-estimate-compare-page.js', import.meta.url), 'utf8')
  assert.match(page, /name="payoffFeeMan"[^>]*min="0"[^>]*max="10000"[^>]*step="0\.0001"/)
  assert.match(page, /payoffFeeMan: values\.payoffFeeMan/)
  assert.match(page, /精算合計/)
})
