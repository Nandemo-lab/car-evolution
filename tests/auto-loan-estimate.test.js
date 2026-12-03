import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateAutoLoan, estimateAutoLoanYen } from '../src/auto-loan-estimate.js'

test('zero interest distributes the principal and adjusts the final yen', () => {
  assert.deepEqual(estimateAutoLoan({ principalMan: '1', annualRatePercent: '0', months: '3' }), {
    regularPayment: 3333, finalPayment: 3334, total: 10000, interest: 0, months: 3,
  })
})

test('fixed-rate equal payment amortizes principal and reports positive interest', () => {
  const result = estimateAutoLoan({ principalMan: '150', annualRatePercent: '1.32', months: '60' })
  assert.equal(result.regularPayment, 25848)
  assert.equal(result.total, 1500000 + result.interest)
  assert.ok(result.finalPayment > 0 && result.finalPayment < result.regularPayment + 100)
  assert.ok(result.interest > 0)
})

test('unset amounts, excessive terms and negative rates cannot become zero', () => {
  const valid = { principalMan: '200', annualRatePercent: '2.5', months: '60' }
  for (const broken of [
    { principalMan: '' }, { principalMan: '-1' }, { principalMan: '0.00001' },
    { annualRatePercent: '' }, { annualRatePercent: '-0.1' },
    { months: '0' }, { months: '181' }, { months: '60.5' },
  ]) assert.throws(() => estimateAutoLoan({ ...valid, ...broken }), RangeError)
})

test('exact-yen principal is paid once including a small non-thousand-yen balance', () => {
  const loan = estimateAutoLoanYen({ principalYen: 2000123, annualRatePercent: 2.5, months: 36 })
  assert.equal(loan.total - loan.interest, 2000123)
  assert.ok(loan.interest > 0 && loan.finalPayment > 0)
  assert.throws(() => estimateAutoLoanYen({ principalYen: 0, annualRatePercent: 2.5, months: 36 }))
})

test('yen rounding never mislabels an early payoff or interest-only loop as a full fixed-payment term', () => {
  assert.throws(() => estimateAutoLoanYen({ principalYen: 1000, annualRatePercent: 0, months: 180 }),
    /指定期間の元利均等返済/)
  assert.throws(() => estimateAutoLoanYen({ principalYen: 1000, annualRatePercent: 30, months: 180 }),
    /指定期間の元利均等返済/)
  assert.throws(() => estimateAutoLoanYen({ principalYen: 1, annualRatePercent: 0, months: 36 }),
    /指定期間の元利均等返済/)
  const short = estimateAutoLoanYen({ principalYen: 1000, annualRatePercent: 0, months: 10 })
  assert.deepEqual([short.regularPayment, short.finalPayment, short.total], [100, 100, 1000])
})
