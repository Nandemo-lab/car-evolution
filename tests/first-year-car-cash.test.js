import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { firstYearCarCash, compareSaleReceiptMonths } from '../src/first-year-car-cash.js'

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
  for (const patch of [{ borrowingYen: '2000001' }, { cashYen: '0.1' }, { proceedsMonth: '13' }, { monthlyLoanYen: '' }, { events: [{ month: '13', amountYen: '300' }] }]) {
    assert.throws(() => firstYearCarCash({ ...base, ...patch }), RangeError)
  }
})

test('known insurance due on purchase day is charged once before later sale proceeds', () => {
  const result = firstYearCarCash({ ...base, events: [{ name: '別払いの保険', month: '0', amountYen: '80000' }] })
  assert.equal(result.rows[0].outYen, 2080000)
  assert.equal(result.purchaseDayGapYen, 80000)
  assert.equal(result.rows[0].events[0].name, '別払いの保険')
  assert.equal(result.rows[3].inYen, 340000)
  assert.equal(result.yearEndYen, firstYearCarCash({ ...base, events: [] }).yearEndYen - 80000)
})

test('changing only the sale receipt month separates liquidity from total cost', () => {
  const comparison = compareSaleReceiptMonths(base, '0')
  assert.equal(comparison.original.additionalReserveYen, 220000)
  assert.equal(comparison.alternative.additionalReserveYen, 20000)
  assert.equal(comparison.reserveDifferenceYen, -200000)
  assert.equal(comparison.purchaseDayGapDifferenceYen, 0)
  assert.equal(comparison.yearEndDifferenceYen, 0)
  assert.deepEqual(comparison.original.rows.map(row => row.balanceYen - comparison.alternative.rows[row.month].balanceYen).slice(0, 4), [-300000, -300000, -300000, 0])
})

test('a later same-year sale increases the purchase-day gap, without changing final cash', () => {
  const comparison = compareSaleReceiptMonths({ ...base, cashYen: '200000', proceedsMonth: '0' }, '12')
  assert.equal(comparison.purchaseDayGapDifferenceYen, 300000)
  assert.equal(comparison.yearEndDifferenceYen, 0)
  assert.throws(() => compareSaleReceiptMonths(base, ''), /比較する売却手取りの入金/)
  assert.throws(() => compareSaleReceiptMonths(base, '13'), /比較する売却手取りの入金/)
})

test('underwater old-car payoff is an expense at its actual month, not negative sale proceeds', () => {
  const noSale = { ...base, proceedsYen: '0', oldCarSettlementYen: '160000', oldCarSettlementMonth: '0' }
  const paidAtPurchase = firstYearCarCash(noSale)
  assert.equal(paidAtPurchase.rows[0].outYen, 2160000)
  assert.equal(paidAtPurchase.rows[0].balanceYen, -160000)
  assert.deepEqual(paidAtPurchase.rows[0].events, [{ name: '旧車の残債精算不足', amountYen: 160000 }])
  const paidAfter = firstYearCarCash({ ...noSale, oldCarSettlementMonth: '4' })
  assert.equal(paidAfter.rows[0].balanceYen, 0)
  assert.equal(paidAfter.rows[4].events[0].amountYen, 160000)
  assert.equal(paidAfter.yearEndYen, paidAtPurchase.yearEndYen)
})

test('old-car settlement cannot silently overlap net sale proceeds or become zero from incomplete fields', () => {
  assert.throws(() => firstYearCarCash({ ...base, oldCarSettlementYen: '160000', oldCarSettlementMonth: '0' }), /同じ旧車/)
  assert.throws(() => firstYearCarCash({ ...base, proceedsYen: '0', oldCarSettlementYen: '160000' }), /両方/)
  assert.throws(() => firstYearCarCash({ ...base, proceedsYen: '0', oldCarSettlementMonth: '0' }), /両方/)
  assert.throws(() => firstYearCarCash({ ...base, proceedsYen: '0', oldCarSettlementYen: '160000', oldCarSettlementMonth: '13' }), /旧車/)
})

test('an optional cash floor is included in starting cash and applied at the tightest month', () => {
  const late = firstYearCarCash({ ...base, cashFloorYen: '150000' })
  assert.equal(late.cashFloorGapYen, 370000)
  assert.equal(late.additionalReserveYen, 220000)
  assert.equal(late.tightestMonth, 2)
  assert.equal(late.yearEndYen, firstYearCarCash(base).yearEndYen)
  const comparison = compareSaleReceiptMonths({ ...base, cashFloorYen: '150000' }, '0')
  assert.equal(comparison.alternative.cashFloorGapYen, 170000)
  assert.equal(comparison.cashFloorGapDifferenceYen, -200000)
  assert.equal(comparison.yearEndDifferenceYen, 0)
  assert.equal(firstYearCarCash({ ...base, cashFloorYen: '0' }).cashFloorGapYen, 220000)
  assert.equal(firstYearCarCash({ ...base, cashFloorYen: '' }).cashFloorYen, undefined)
  assert.throws(() => firstYearCarCash({ ...base, cashFloorYen: '500001' }), /内数/)
})

test('the cash floor is explained as an optional part of the same cash input', () => {
  const html = readFileSync(new URL('../first-year-car-cash-calendar.html', import.meta.url), 'utf8')
  assert.match(html, /name="cashFloorYen"/)
  assert.match(html, /確保分を除いている場合は空欄/)
  assert.match(html, /追加37万円/)
})
