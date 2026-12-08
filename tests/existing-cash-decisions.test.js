import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareRepairWarrantyQuotes, secondCarCashPaths, inspectionSaleCashPaths } from '../src/existing-cash-decisions.js'
import { existingCashGuideSection } from '../src/existing-cash-guide-html.js'

test('repair and warranty bills already inside a dealer quote are never added again', () => {
  const input = { aTotalYen: '2500000', aOutsideRepairYen: '0', aOutsideWarrantyYen: '0',
    bTotalYen: '2350000', bOutsideRepairYen: '200000', bOutsideWarrantyYen: '30000' }
  const comparison = compareRepairWarrantyQuotes(input)
  assert.equal(comparison.a.dueYen, 2500000)
  assert.equal(comparison.b.dueYen, 2580000)
  assert.equal(comparison.differenceYen, -80000)
  for (const invalid of ['', '-1', '1.5', '100000001']) {
    assert.throws(() => compareRepairWarrantyQuotes({ ...input, bOutsideRepairYen: invalid }), RangeError)
  }
})

test('second-car cash charges old repayments only until sale and treats payoff as sale-date amount', () => {
  const input = { oldLoanMonthlyYen: '20000', oldLoanMonths: '6', newLoanMonthlyYen: '30000',
    oldRunningMonthlyYen: '10000', parkingMonthlyYen: '12000', saleAfterMonths: '4',
    payoffYen: '40000', saleProceedsYen: '150000' }
  const cash = secondCarCashPaths(input)
  assert.equal(cash.keepOutflowYen, 12 * (30000 + 10000 + 12000) + 6 * 20000)
  assert.equal(cash.sellBeforeSettlementYen, 12 * 30000 + 4 * (10000 + 12000 + 20000))
  assert.equal(cash.settlementCashYen, -110000)
  assert.equal(cash.sellNetCashYen, cash.sellBeforeSettlementYen - 110000)
  assert.equal(secondCarCashPaths({ ...input, saleAfterMonths: '0' }).sellBeforeSettlementYen, 360000)
  assert.throws(() => secondCarCashPaths({ ...input, saleAfterMonths: '13' }), RangeError)
  assert.throws(() => secondCarCashPaths({ ...input, payoffYen: '' }), RangeError)
})

test('inspection paths deduct different dated costs and never reuse purchase expenses', () => {
  const input = { earlySaleYen: '800000', transitMonthlyYen: '30000', transitMonths: '2',
    inspectionYen: '120000', oldRunningMonthlyYen: '10000', delayedMonths: '6', laterSaleYen: '820000' }
  const cash = inspectionSaleCashPaths(input)
  assert.equal(cash.earlyNetCashYen, 740000)
  assert.equal(cash.laterNetCashYen, 640000)
  assert.equal(cash.laterHoldingYen, 180000)
  assert.throws(() => inspectionSaleCashPaths({ ...input, delayedMonths: '1.5' }), RangeError)
})

test('only the three intended existing URLs contain their own accessible decision forms', () => {
  for (const slug of ['used-car-estimate-repair-warranty-total', 'second-car-household-first-year-overlapping-cost', 'inspection-before-replacement-repair-or-sell']) {
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(existingCashGuideSection(slug).includes('aria-live="polite"'))
    assert.match(html, new RegExp(`data-existing-cash-decision="${slug}"`))
    assert.match(html, /src="\/src\/existing-cash-guide-page\.js"/)
  }
  assert.equal(existingCashGuideSection('car-loan-three-five-ten-year-ownership'), '')
})
