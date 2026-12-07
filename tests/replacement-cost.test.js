import test from 'node:test'
import assert from 'node:assert/strict'
import { compareReplacementCosts } from '../src/replacement-cost.js'
import { readFileSync } from 'node:fs'

test('purchase total is compared with each independent net sale quote', () => {
  assert.deepEqual(compareReplacementCosts({ purchaseWithTrade: '250.5', purchaseWithoutTrade: '245.5', tradeIn: '80', separateSale: '95.2' }), {
    tradeInDifference: 170.5, separateSaleDifference: 150.3, saving: 20.2,
    separatePurchaseBeforeSaleMan: 245.5,
  })
  assert.equal(compareReplacementCosts({ purchaseWithTrade: '100', purchaseWithoutTrade: '110', tradeIn: '120', separateSale: '90' }).tradeInDifference, -20)
})

test('missing or invalid quotes never become zero', () => {
  for (const purchaseWithoutTrade of ['', '-1', '1.00001', 'Infinity', 'NaN']) {
    assert.throws(() => compareReplacementCosts({ purchaseWithTrade: '1', purchaseWithoutTrade, tradeIn: '1', separateSale: '1' }))
  }
})

test('a one-yen difference and purchase-day cash need keep the written quote precision', () => {
  assert.deepEqual(compareReplacementCosts({ purchaseWithTrade: '250.0001', purchaseWithoutTrade: '245.0002',
    tradeIn: '80', separateSale: '75.0002' }), {
    tradeInDifference: 170.0001, separateSaleDifference: 170, saving: 0.0001,
    separatePurchaseBeforeSaleMan: 245.0002,
  })
  for (const page of ['trade-in-vs-separate-sale.html', 'voxy-80-used-check.html', 'n-box-jf1-used-check.html']) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    assert.match(html, /name="purchaseWithTrade"[^>]*step="0\.0001"/)
    assert.match(html, /name="separateSale"[^>]*step="0\.0001"/)
  }
})

test('optional cash balance shows only purchase-day liquidity gap, never changes final net expense', () => {
  const quotes = { purchaseWithTrade: '250', purchaseWithoutTrade: '245.0002', tradeIn: '80', separateSale: '90' }
  const baseline = compareReplacementCosts(quotes)
  assert.equal(baseline.purchaseDayShortfallMan, undefined)
  assert.equal(compareReplacementCosts({ ...quotes, availableCash: '' }).purchaseDayShortfallMan, undefined)
  const withCash = compareReplacementCosts({ ...quotes, availableCash: '200.0001' })
  assert.equal(withCash.purchaseDayShortfallMan, 45.0001)
  assert.equal(withCash.separateSaleDifference, baseline.separateSaleDifference)
  assert.equal(withCash.saving, baseline.saving)
  assert.equal(compareReplacementCosts({ ...quotes, availableCash: '300' }).purchaseDayShortfallMan, 0)
  assert.throws(() => compareReplacementCosts({ ...quotes, availableCash: '200.00001' }), RangeError)
  for (const page of ['trade-in-vs-separate-sale.html', 'voxy-80-used-check.html', 'n-box-jf1-used-check.html']) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    assert.match(html, /name="availableCash"[^>]*step="0\.0001"/)
  }
})
