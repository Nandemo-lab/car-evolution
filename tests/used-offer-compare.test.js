import test from 'node:test'
import assert from 'node:assert/strict'
import { compareUsedOffers, borrowableOfferDifference, describeUsedOfferNet } from '../src/used-offer-compare.js'
import { estimateAutoLoan } from '../src/auto-loan-estimate.js'
import { readFileSync } from 'node:fs'

test('two different purchase offers include immediate costs and separate trade-in quotes', () => {
  assert.deepEqual(compareUsedOffers({ priceA:'250.5', repairA:'12.3', tradeA:'80', priceB:'240', repairB:'30', tradeB:'70' }), {
    totalA:182.8, totalB:200, difference:17.2, lower:'A',
  })
  assert.equal(compareUsedOffers({ priceA:1,repairA:0,tradeA:0,priceB:1,repairB:0,tradeB:0 }).lower,'same')
})

test('empty, negative, excessive and sub-yen amounts are rejected', () => {
  for (const bad of ['', '-1', '0.00001', 'Infinity', '10000.1']) {
    assert.throws(() => compareUsedOffers({ priceA:bad,repairA:0,tradeA:0,priceB:1,repairB:0,tradeB:0 }))
  }
})

test('one-yen quote differences remain exact through comparison and loan handoff', () => {
  const quotes = { priceA: '250.0001', repairA: '0.0001', tradeA: '80',
    priceB: '250.0001', repairB: '0', tradeB: '80' }
  assert.deepEqual(compareUsedOffers(quotes), {
    totalA: 170.0002, totalB: 170.0001, difference: 0.0001, lower: 'B',
  })
  const principal = borrowableOfferDifference(quotes, 'A')
  assert.equal(estimateAutoLoan({ principalMan: principal, annualRatePercent: 2, months: 60 }).total -
    estimateAutoLoan({ principalMan: principal, annualRatePercent: 2, months: 60 }).interest, 1700002)
  for (const page of ['used-car-estimate-compare.html', 'noah-voxy-80-used-compare.html']) {
    const form = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    assert.match(form, /name="priceA"[^>]*step="0\.0001"/)
    if (page === 'used-car-estimate-compare.html') assert.match(form,
      /name="principalMan"[^>]*min="0\.0001"[^>]*step="0\.0001"/)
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

test('a trade-in larger than purchase and immediate costs is a net receipt, never a loan', () => {
  const quotes = { priceA: '150', repairA: '5', tradeA: '200', priceB: '145', repairB: '10', tradeB: '25' }
  const comparison = compareUsedOffers(quotes)
  assert.deepEqual([comparison.totalA, comparison.totalB, comparison.lower], [-45, 130, 'A'])
  assert.equal(describeUsedOfferNet(comparison.totalA), '下取り手取りが購入・整備費を45万円上回る')
  assert.equal(describeUsedOfferNet(comparison.totalB), '実質負担130万円')
  assert.equal(borrowableOfferDifference(quotes, 'A'), null)
  assert.equal(borrowableOfferDifference(quotes, 'B'), 130)
  assert.throws(() => describeUsedOfferNet(NaN), RangeError)
})
