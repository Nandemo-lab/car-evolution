import test from 'node:test'
import assert from 'node:assert/strict'
import { compareReplacementCosts } from '../src/replacement-cost.js'

test('purchase total is compared with each independent net sale quote', () => {
  assert.deepEqual(compareReplacementCosts({ purchase: '250.5', tradeIn: '80', separateSale: '95.2' }), {
    tradeInDifference: 170.5, separateSaleDifference: 155.3, saving: 15.2,
  })
  assert.equal(compareReplacementCosts({ purchase: '100', tradeIn: '120', separateSale: '90' }).tradeInDifference, -20)
})

test('missing or invalid quotes never become zero', () => {
  for (const purchase of ['', '-1', '1.05', 'Infinity', 'NaN']) {
    assert.throws(() => compareReplacementCosts({ purchase, tradeIn: '1', separateSale: '1' }))
  }
})
