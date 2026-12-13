import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareNegativeEquityRoutes } from '../src/negative-equity-routes.js'

const quotes = { grossQuotesConfirmed: 'on', cashYen: '700000',
  tradePurchaseYen: '2600000', tradeOfferYen: '950000', tradePayoffYen: '1200000', tradeFeeYen: '10000', tradeBorrowingYen: '2000000',
  separatePurchaseYen: '2500000', separateOfferYen: '1100000', separatePayoffYen: '1200000', separateFeeYen: '20000', separateBorrowingYen: '2000000',
  separateReceiptTiming: 'after' }

test('negative equity and later sale use the old payoff once without treating new loan as cost relief', () => {
  const result = compareNegativeEquityRoutes(quotes)
  assert.deepEqual(result.trade, { netSaleYen: -260000, finalNetCostYen: 2860000,
    purchaseDayBalanceYen: -160000, afterSaleBalanceYen: -160000, extraCashNeededYen: 160000, borrowedYen: 2000000 })
  assert.deepEqual(result.separate, { netSaleYen: -120000, finalNetCostYen: 2620000,
    purchaseDayBalanceYen: 200000, afterSaleBalanceYen: 80000, extraCashNeededYen: 0, borrowedYen: 2000000 })
  assert.equal(result.lowerFinalCost, 'separate')
  assert.equal(result.finalCostDifferenceYen, 240000)
})

test('receipt before purchase changes temporary cash only; different sale-day payoff changes final net', () => {
  const later = compareNegativeEquityRoutes(quotes)
  const earlier = compareNegativeEquityRoutes({ ...quotes, separateReceiptTiming: 'before' })
  assert.equal(earlier.separate.purchaseDayBalanceYen, 80000)
  assert.equal(earlier.separate.finalNetCostYen, later.separate.finalNetCostYen)
  const costlierPayoff = compareNegativeEquityRoutes({ ...quotes, separatePayoffYen: '1300000' })
  assert.equal(costlierPayoff.separate.finalNetCostYen, later.separate.finalNetCostYen + 100000)
})

test('cash or borrowing changes liquidity without erasing future repayment', () => {
  const baseline = compareNegativeEquityRoutes(quotes)
  const lessBorrowing = compareNegativeEquityRoutes({ ...quotes, separateBorrowingYen: '1000000' })
  assert.equal(lessBorrowing.separate.finalNetCostYen, baseline.separate.finalNetCostYen)
  assert.equal(lessBorrowing.separate.extraCashNeededYen, 920000)
  assert.equal(lessBorrowing.trade.finalNetCostYen, baseline.trade.finalNetCostYen)
})

test('unknown, negative, fractional, embedded or impossible quote conditions are rejected', () => {
  for (const [name, value] of [
    ['grossQuotesConfirmed', undefined], ['tradePayoffYen', ''], ['separateFeeYen', '-1'],
    ['tradeOfferYen', '1.5'], ['cashYen', 'Infinity'], ['tradeBorrowingYen', '2600001'],
    ['separateReceiptTiming', 'later']]) {
    assert.throws(() => compareNegativeEquityRoutes({ ...quotes, [name]: value }), RangeError)
  }
})

test('enhanced existing page includes source, live form and terms without creating another URL', () => {
  const page = readFileSync(new URL('../trade-in-vs-separate-sale.html', import.meta.url), 'utf8')
  assert.match(page, /id="negative-equity-routes-form"/)
  assert.match(page, /grossQuotesConfirmed/)
  assert.match(page, /www\.jpuc\.or\.jp\/useful\/article\/loan\//)
  assert.match(page, /www\.aftc\.or\.jp\/contents\/am\/kiyaku\/chuuko\/hitsuyou\.html/)
  assert.match(readFileSync(new URL('../src/trade-in-vs-separate-sale-page.js', import.meta.url), 'utf8'), /negative-equity-routes-page/)
})
