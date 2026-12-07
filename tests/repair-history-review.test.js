import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { reviewRepairHistory } from '../src/repair-history-review-core.js'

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

test('source page names the evidence boundary and does not promise an inspection', async () => {
  const html = await readFile(new URL('../used-car-repair-history-display-check.html', import.meta.url), 'utf8')
  assert.match(html, /骨格に当たる部位/)
  assert.match(html, /外板部分の交換や補修/)
  assert.match(html, /事故がなかった/)
  assert.match(html, /修復箇所を記した書面/)
  assert.match(html, /2026年12月8日/)
})
