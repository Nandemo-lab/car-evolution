import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareSaleOfferRange } from '../src/sale-offer-range.js'
import { qualifiesImageFreeCalculator } from '../scripts/quality-calculator-no-image.mjs'

const input = {
  lowOfferYen: '900000', highOfferYen: '1200000', payoffYen: '850000',
  saleFeesYen: '10000', purchaseYen: '2500000', borrowingYen: '2000000',
  cashYen: '400000', receiptTiming: 'before', sameCarTerms: 'on',
}

test('range shows purchase-day liquidity and the one-time old-car payoff', () => {
  assert.deepEqual(compareSaleOfferRange(input), {
    low: { offerYen: 900000, netSaleYen: 40000, purchaseDayBalanceYen: -60000,
      afterSaleBalanceYen: -60000, purchaseDayGapYen: 60000, reserveYen: 60000 },
    high: { offerYen: 1200000, netSaleYen: 340000, purchaseDayBalanceYen: 240000,
      afterSaleBalanceYen: 240000, purchaseDayGapYen: 0, reserveYen: 0 },
    receiptTiming: 'before', breakEvenOfferYen: 960000,
    purchaseDayGapIndependentOfOfferYen: 0, reserveRangeYen: 60000,
  })
})

test('later sale cannot repair a purchase-day shortage even at a higher offer', () => {
  const later = compareSaleOfferRange({ ...input, receiptTiming: 'after' })
  assert.equal(later.low.purchaseDayGapYen, 100000)
  assert.equal(later.high.purchaseDayGapYen, 100000)
  assert.equal(later.low.reserveYen, 100000)
  assert.equal(later.high.reserveYen, 100000)
  assert.equal(later.low.afterSaleBalanceYen, -60000)
  assert.equal(later.high.afterSaleBalanceYen, 240000)
  assert.equal(later.purchaseDayGapIndependentOfOfferYen, 100000)
  assert.equal(later.reserveRangeYen, 0)
})

test('documented early old-loan payoff worsens purchase-day liquidity without charging payoff twice', () => {
  const later = compareSaleOfferRange({ ...input, receiptTiming: 'after', earlyPayoffYen: '200000' })
  assert.equal(later.low.purchaseDayGapYen, 300000)
  assert.equal(later.high.purchaseDayGapYen, 300000)
  assert.equal(later.low.afterSaleBalanceYen, -60000)
  assert.equal(later.high.afterSaleBalanceYen, 240000)
  assert.equal(later.breakEvenOfferYen, 960000)
  assert.equal(later.purchaseDayGapIndependentOfOfferYen, 300000)
  assert.throws(() => compareSaleOfferRange({ ...input, earlyPayoffYen: '200000' }), /先払い残債/)
  assert.throws(() => compareSaleOfferRange({ ...input, receiptTiming: 'after', earlyPayoffYen: '850001' }), /先払い残債/)
})

test('an underwater old loan makes the sale-day shortfall explicit', () => {
  const result = compareSaleOfferRange({ ...input, payoffYen: '1300000',
    cashYen: '700000', receiptTiming: 'after' })
  assert.equal(result.low.netSaleYen, -410000)
  assert.equal(result.low.purchaseDayBalanceYen, 200000)
  assert.equal(result.low.afterSaleBalanceYen, -210000)
  assert.equal(result.low.reserveYen, 210000)
  assert.equal(result.high.reserveYen, 0)
})

test('no assumed quote, loan or timing and no borrowed principal double count', () => {
  for (const field of ['lowOfferYen', 'highOfferYen', 'payoffYen', 'saleFeesYen',
    'purchaseYen', 'borrowingYen', 'cashYen']) {
    for (const value of ['', '-1', '1.5', '100000001', 'Infinity']) {
      assert.throws(() => compareSaleOfferRange({ ...input, [field]: value }), RangeError)
    }
  }
  assert.throws(() => compareSaleOfferRange({ ...input, lowOfferYen: '1300000' }), RangeError)
  assert.throws(() => compareSaleOfferRange({ ...input, borrowingYen: '2600000' }), RangeError)
  assert.throws(() => compareSaleOfferRange({ ...input, purchaseYen: '0' }), RangeError)
  assert.throws(() => compareSaleOfferRange({ ...input, receiptTiming: '' }), RangeError)
  assert.throws(() => compareSaleOfferRange({ ...input, sameCarTerms: '' }), RangeError)
})

test('new page is reachable, has explicit inputs and does not transmit visitor quotes', () => {
  const page = readFileSync(new URL('../replacement-sale-offer-range.html', import.meta.url), 'utf8')
  const hub = readFileSync(new URL('../trade-in-vs-separate-sale.html', import.meta.url), 'utf8')
  const config = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8')
  const script = readFileSync(new URL('../src/sale-offer-range-page.js', import.meta.url), 'utf8')
  for (const field of Object.keys(input)) assert.match(page, new RegExp(`name="${field}"[^>]*required`))
  assert.match(page, /name="earlyPayoffYen"[^>]*required/)
  assert.match(hub, /href="\/replacement-sale-offer-range\.html"/)
  assert.match(config, /'replacement-sale-offer-range\.html': \{/)
  assert.doesNotMatch(script, /trackEvent|fetch\(|localStorage|sessionStorage/)
})

test('image-free quality gate requires the actual calculator, comparison and sources', () => {
  const html = readFileSync(new URL('../replacement-sale-offer-range.html', import.meta.url), 'utf8')
  const main = html.match(/<main[\s\S]*?<\/main>/)[0]
  const check = (source, content = main) => qualifiesImageFreeCalculator({
    url: '/replacement-sale-offer-range.html', html: source, main: content, chars: 1800,
  })
  assert.equal(check(html), true)
  assert.equal(check(html.replace('src="/src/sale-offer-range-page.js"', '')), false)
  assert.equal(check(html, main.replace('name="sameCarTerms"', 'name="other"')), false)
  assert.equal(check(html, main.replace('href="https://www.jpuc.or.jp/useful/article/loan/"', 'href="#"')), false)
})
