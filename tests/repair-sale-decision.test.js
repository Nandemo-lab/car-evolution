import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareRepairBeforeSale } from '../src/repair-sale-decision.js'

const quote = {
  asIsOfferYen: '600000', repairedOfferYen: '650000', repairYen: '100000',
  asIsTravelYen: '0', repairTravelYen: '20000', loanSettlementYen: '0',
  purchaseYen: '2500000',
}

test('repair and replacement use written totals without counting the old repair twice', () => {
  assert.deepEqual(compareRepairBeforeSale(quote), {
    asIsNetYen: 600000, repairedNetYen: 530000,
    differenceYen: -70000, breakEvenRepairedOfferYen: 720000,
    asIsPurchaseCashYen: 1900000, repairedPurchaseCashYen: 1970000,
    asIsSurplusYen: 0, repairedSurplusYen: 0,
  })
})

test('underwater old loan is settled once per alternative, with no effect on their difference', () => {
  const baseline = compareRepairBeforeSale(quote)
  const underwater = compareRepairBeforeSale({ ...quote, loanSettlementYen: '700000' })
  assert.equal(underwater.asIsNetYen, -100000)
  assert.equal(underwater.repairedNetYen, -170000)
  assert.equal(underwater.asIsPurchaseCashYen, 2600000)
  assert.equal(underwater.repairedPurchaseCashYen, 2670000)
  assert.equal(underwater.differenceYen, baseline.differenceYen)
  assert.equal(underwater.breakEvenRepairedOfferYen, baseline.breakEvenRepairedOfferYen)
})

test('different mobility costs and a surplus are shown without negative purchase cash', () => {
  const result = compareRepairBeforeSale({ ...quote, asIsTravelYen: '100000', repairTravelYen: '0',
    purchaseYen: '100000', loanSettlementYen: '0' })
  assert.equal(result.differenceYen, 50000)
  assert.equal(result.breakEvenRepairedOfferYen, 600000)
  assert.equal(result.asIsPurchaseCashYen, 0)
  assert.equal(result.repairedPurchaseCashYen, 0)
  assert.equal(result.asIsSurplusYen, 400000)
  assert.equal(result.repairedSurplusYen, 450000)
})

test('a large as-is bridge cost can make the break-even repaired offer below zero', () => {
  const result = compareRepairBeforeSale({ ...quote, asIsOfferYen: '10000', repairYen: '0',
    asIsTravelYen: '20000', repairTravelYen: '0', repairedOfferYen: '0' })
  assert.equal(result.breakEvenRepairedOfferYen, -10000)
  assert.equal(result.differenceYen, 10000)
})

test('confirmed direct warranty payment reduces only own repair cost, never the purchase price', () => {
  const covered = compareRepairBeforeSale({ ...quote, confirmedWarrantyYen: '60000' })
  assert.equal(covered.repairOwnYen, 40000)
  assert.equal(covered.repairedNetYen, 590000)
  assert.equal(covered.repairedPurchaseCashYen, 1910000)
  assert.equal(covered.breakEvenRepairedOfferYen, 660000)
  assert.throws(() => compareRepairBeforeSale({ ...quote, confirmedWarrantyYen: '100001' }), /保証会社/)
  assert.throws(() => compareRepairBeforeSale({ ...quote, confirmedWarrantyYen: '-1' }), /保証会社/)
})

test('repair paid before the sale has its own temporary cash gap without adding repair twice', () => {
  const ordinary = compareRepairBeforeSale({ ...quote, cashBeforeRepairYen: '50000' })
  assert.equal(ordinary.repairBeforeSaleOutYen, 120000)
  assert.equal(ordinary.repairBeforeSaleGapYen, 70000)
  assert.equal(ordinary.repairedNetYen, 530000)
  assert.equal(ordinary.repairedPurchaseCashYen, 1970000)
  const covered = compareRepairBeforeSale({ ...quote, cashBeforeRepairYen: '50000', confirmedWarrantyYen: '60000' })
  assert.equal(covered.repairBeforeSaleOutYen, 60000)
  assert.equal(covered.repairBeforeSaleGapYen, 10000)
  assert.equal(covered.repairedNetYen, 590000)
  assert.equal(compareRepairBeforeSale({ ...quote, cashBeforeRepairYen: '0' }).repairBeforeSaleGapYen, 120000)
  assert.equal(compareRepairBeforeSale({ ...quote, cashBeforeRepairYen: '' }).repairBeforeSaleGapYen, undefined)
  assert.throws(() => compareRepairBeforeSale({ ...quote, cashBeforeRepairYen: '-1' }), RangeError)
})

test('missing, fractional, unsafe and negative amounts never silently become zero', () => {
  for (const field of Object.keys(quote)) {
    for (const value of ['', '-1', '1.5', 'Infinity', '100000001']) {
      assert.throws(() => compareRepairBeforeSale({ ...quote, [field]: value }), RangeError)
    }
  }
  assert.throws(() => compareRepairBeforeSale({ ...quote, purchaseYen: '0' }), RangeError)
})

test('existing guide has explicit inputs, local comparison and no analytics payload of quotes', () => {
  const html = readFileSync(new URL('../repair-before-selling-car-as-is-replacement-cost.html', import.meta.url), 'utf8')
  const script = readFileSync(new URL('../src/repair-sale-page.js', import.meta.url), 'utf8')
  for (const field of Object.keys(quote)) {
    assert.match(html, new RegExp(`name="${field}"[^>]*required`))
  }
  assert.match(html, /src="\/src\/repair-sale-page\.js"/)
  assert.match(html, /name="cashBeforeRepairYen"/)
  assert.match(html, /一時不足と購入に必要な現金は同じ支払を含むため足し合わせず/)
  assert.doesNotMatch(script, /trackEvent|fetch\(|localStorage|sessionStorage/)
})
