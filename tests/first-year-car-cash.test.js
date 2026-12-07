import test from 'node:test'
import assert from 'node:assert/strict'
import { firstYearCarCash } from '../src/first-year-car-cash.js'

const base = { purchaseYen: '2000000', borrowingYen: '1500000', cashYen: '500000', proceedsYen: '300000', proceedsMonth: '3', monthlyAvailableYen: '40000', monthlyLoanYen: '30000', monthlyRunningYen: '20000', events: [{ name: '車検・整備', month: '2', amountYen: '200000' }] }

test('late sale proceeds cannot pay the purchase date or earlier inspection bill', () => {
  const result = firstYearCarCash(base)
  assert.equal(result.rows.length, 13)
  assert.equal(result.purchaseDayGapYen, 0)
  assert.equal(result.rows[1].balanceYen, -10000)
  assert.equal(result.rows[2].balanceYen, -220000)
  assert.equal(result.rows[3].balanceYen, 70000)
  assert.equal(result.additionalReserveYen, 220000)
  assert.equal(result.tightestMonth, 2)
})

test('same sale amount received before buying changes the peak reserve, not the sale total', () => {
  const result = firstYearCarCash({ ...base, proceedsMonth: '0' })
  assert.equal(result.purchaseDayGapYen, 0)
  assert.equal(result.additionalReserveYen, 20000)
  assert.equal(result.rows[2].balanceYen, 80000)
  assert.equal(result.yearEndYen, firstYearCarCash(base).yearEndYen)
})

test('purchase-day gap and omitted or partial events remain explicit', () => {
  const result = firstYearCarCash({ ...base, cashYen: '0', proceedsYen: '0', events: [{ month: '', amountYen: '' }] })
  assert.equal(result.purchaseDayGapYen, 500000)
  assert.equal(result.additionalReserveYen, 620000)
  assert.throws(() => firstYearCarCash({ ...base, events: [{ name: '保険', month: '5', amountYen: '' }] }), /保険/)
  assert.throws(() => firstYearCarCash({ ...base, events: [{ name: '保険', month: '', amountYen: '1000' }] }), /保険/)
})

test('rejects invalid yen, dates and borrowing above purchase amount', () => {
  for (const patch of [{ borrowingYen: '2000001' }, { cashYen: '0.1' }, { proceedsMonth: '13' }, { monthlyLoanYen: '' }, { events: [{ month: '0', amountYen: '300' }] }]) {
    assert.throws(() => firstYearCarCash({ ...base, ...patch }), RangeError)
  }
})
