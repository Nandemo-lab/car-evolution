import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { reviewRepairHistory, repairHistoryPurchaseCash } from '../src/repair-history-review-core.js'

test('disclosure mismatch and missing location note remain unresolved', () => {
  const mismatch = reviewRepairHistory({ advertisement: 'no', display: 'yes', locationNote: 'no', vehicleMatch: 'yes', bodywork: 'no' })
  assert.equal(mismatch.status, 'hold')
  assert.ok(mismatch.tasks.some(task => task.includes('広告と店頭')))
  assert.ok(mismatch.tasks.some(task => task.includes('修復箇所')))
})

test('unknown is a request for evidence, not an automatic positive history', () => {
  const unknown = reviewRepairHistory({ advertisement: 'unknown', display: 'unknown', locationNote: 'unknown', vehicleMatch: 'unknown', bodywork: 'unknown' })
  assert.equal(unknown.status, 'hold')
  assert.ok(unknown.tasks.some(task => task.includes('書面')))
  assert.ok(unknown.tasks.some(task => task.includes('車台番号')))
  assert.ok(!unknown.tasks.some(task => task.includes('修正・交換した部位')))
})

test('matched disclosure still only proceeds to physical and contract review', () => {
  const matched = reviewRepairHistory({ advertisement: 'yes', display: 'yes', locationNote: 'yes', vehicleMatch: 'yes', bodywork: 'no' })
  assert.equal(matched.status, 'review')
  assert.match(matched.heading, /現車と契約条件/)
  assert.ok(matched.tasks.some(task => task.includes('価格だけで安全性')))
})

test('same-vehicle documented repair is counted once, with purchase-day cash timing separate', () => {
  const quote = { vehicleMatch: 'yes', purchaseYen: '2000000', separateRepairYen: '200000',
    sellerRepairYen: '50000', borrowingYen: '1500000', cashYen: '550000', repairDue: 'later' }
  const later = repairHistoryPurchaseCash(quote)
  assert.equal(later.repairOwnYen, 150000)
  assert.equal(later.purchaseDayCashNeedYen, 500000)
  assert.equal(later.purchaseDayGapYen, 0)
  assert.equal(later.laterRepairYen, 150000)
  assert.equal(later.totalGapAfterRepairYen, 100000)
  const now = repairHistoryPurchaseCash({ ...quote, repairDue: 'purchase' })
  assert.equal(now.purchaseDayGapYen, 100000)
  assert.equal(now.totalGapAfterRepairYen, later.totalGapAfterRepairYen)
  assert.throws(() => repairHistoryPurchaseCash({ ...quote, vehicleMatch: 'no' }), /車台番号/)
  assert.throws(() => repairHistoryPurchaseCash({ ...quote, sellerRepairYen: '200001' }), /販売店直接負担/)
  assert.throws(() => repairHistoryPurchaseCash({ ...quote, separateRepairYen: '' }), /未確認額/)
  assert.throws(() => repairHistoryPurchaseCash({ ...quote, borrowingYen: '2000001' }), /借入/)
})

test('source page names the evidence boundary and does not promise an inspection', async () => {
  const html = await readFile(new URL('../used-car-repair-history-display-check.html', import.meta.url), 'utf8')
  assert.match(html, /骨格に当たる部位/)
  assert.match(html, /外板部分の交換や補修/)
  assert.match(html, /事故がなかった/)
  assert.match(html, /修復箇所を記した書面/)
  assert.match(html, /2026年12月8日/)
  assert.match(html, /name="separateRepairYen"[^>]*step="1"/)
  assert.doesNotMatch(html, /name="separateRepairYen"[^>]*required/)
})
