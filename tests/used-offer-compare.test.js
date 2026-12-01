import test from 'node:test'
import assert from 'node:assert/strict'
import { compareUsedOffers, borrowableOfferDifference } from '../src/used-offer-compare.js'

test('two different purchase offers include immediate costs and separate trade-in quotes', () => {
  assert.deepEqual(compareUsedOffers({ priceA:'250.5', repairA:'12.3', tradeA:'80', priceB:'240', repairB:'30', tradeB:'70' }), {
    totalA:182.8, totalB:200, difference:17.2, lower:'A',
  })
  assert.equal(compareUsedOffers({ priceA:1,repairA:0,tradeA:0,priceB:1,repairB:0,tradeB:0 }).lower,'same')
})

test('empty, negative, excessive and finer-than-quoted amounts are rejected', () => {
  for (const bad of ['', '-1', '0.01', 'Infinity', '10000.1']) {
    assert.throws(() => compareUsedOffers({ priceA:bad,repairA:0,tradeA:0,priceB:1,repairB:0,tradeB:0 }))
  }
})

test('loan handoff uses the already netted amount and does not create a loan from a net receipt', () => {
  const quotes = { priceA: '150', repairA: '5', tradeA: '40', priceB: '145', repairB: '10', tradeB: '25' }
  assert.equal(borrowableOfferDifference(quotes, 'A'), 115)
  assert.equal(borrowableOfferDifference(quotes, 'B'), 130)
  assert.equal(borrowableOfferDifference({ ...quotes, tradeA: '200' }, 'A'), null)
  assert.throws(() => borrowableOfferDifference({ ...quotes, repairA: '' }, 'A'))
  assert.throws(() => borrowableOfferDifference(quotes, 'C'))
})
