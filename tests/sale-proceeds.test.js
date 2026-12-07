import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { saleProceeds } from '../src/sale-proceeds.js'

test('payoff deficit and delayed sale are separate from purchase-day liquidity', () => {
  const positive = saleProceeds({ offerMan: '250', payoffMan: '190', feeMan: '2', purchaseMan: '300', cashMan: '200' })
  assert.deepEqual(positive, { netYen: 580000, settlementShortfallYen: 0, payoffYen: 1920000,
    purchaseAfterSaleYen: 2420000, surplusAfterPurchaseYen: 0, purchaseDayPaymentYen: 3000000, purchaseDayShortfallYen: 1000000 })
  const deficit = saleProceeds({ offerMan: '150', payoffMan: '190', feeMan: '2', purchaseMan: '300' })
  assert.equal(deficit.settlementShortfallYen, 420000)
  assert.equal(deficit.purchaseAfterSaleYen, 3420000)
  assert.equal(deficit.purchaseDayShortfallYen, undefined)
  const surplus = saleProceeds({ offerMan: '400', payoffMan: '0', feeMan: '0', purchaseMan: '300' })
  assert.equal(surplus.surplusAfterPurchaseYen, 1000000)
})

test('missing and sub-yen inputs never become invented cash', () => {
  for (const values of [
    { offerMan: '', payoffMan: 0, feeMan: 0 },
    { offerMan: 1, payoffMan: '', feeMan: 0 },
    { offerMan: 1, payoffMan: 0, feeMan: '0.00001' },
    { offerMan: 1, payoffMan: 0, feeMan: 0, cashMan: 1 },
  ]) assert.throws(() => saleProceeds(values), RangeError)
})

test('new calculator has source and paths from both purchasing decisions', async () => {
  const page = await readFile(new URL('../sale-loan-balance-purchase-cash.html', import.meta.url), 'utf8')
  assert.match(page, /jpuc\.or\.jp\/useful\/article\/loan\//)
  assert.match(page, /<form id="sale-proceeds-form"/)
  assert.match(page, /\/trade-in-vs-separate-sale\.html/)
  for (const slug of ['trade-in-vs-separate-sale', 'used-car-estimate-compare']) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.match(html, /href="\/sale-loan-balance-purchase-cash\.html"/)
  }
})
