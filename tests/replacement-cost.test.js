import test from 'node:test'
import assert from 'node:assert/strict'
import { compareReplacementCosts } from '../src/replacement-cost.js'

test('purchase total is compared with each independent net sale quote', () => {
  assert.deepEqual(compareReplacementCosts({ purchaseWithTrade: '250.5', purchaseWithoutTrade: '245.5', tradeIn: '80', separateSale: '95.2' }), {
    tradeInDifference: 170.5, separateSaleDifference: 150.3, saving: 20.2,
    separatePurchaseBeforeSaleMan: 245.5,
  })
  assert.equal(compareReplacementCosts({ purchaseWithTrade: '100', purchaseWithoutTrade: '110', tradeIn: '120', separateSale: '90' }).tradeInDifference, -20)
})

test('missing or invalid quotes never become zero', () => {
  for (const purchaseWithoutTrade of ['', '-1', '1.05', 'Infinity', 'NaN']) {
    assert.throws(() => compareReplacementCosts({ purchaseWithTrade: '1', purchaseWithoutTrade, tradeIn: '1', separateSale: '1' }))
  }
})
