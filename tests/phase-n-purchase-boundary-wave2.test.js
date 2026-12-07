import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { phase21CostDecisionMatrices } from '../src/data/phase21-cost-decision-matrices.js'
import { phase22BuyerDecisionMatrices } from '../src/data/phase22-buyer-decision-matrices.js'

const readPage = slug => readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')

test('purchase total and resale guides prevent duplicated cash and payoff accounting', async () => {
  const downPayment = buyerDecisionGuides.find(guide => guide.slug === 'car-down-payment-price-difference')
  const resale = buyerDecisionGuides.find(guide => guide.slug === 'used-car-three-year-vs-ten-year-resale')

  assert.match(downPayment.method, /支払総額から確定した頭金だけを一度引いた/)
  assert.match(downPayment.worked, /保証料5万円.*再加算しません/)
  assert.match(resale.method, /確定費用を控除した手取りとして一度だけ/)
  assert.match(resale.worked, /返済総額へ未払い元金を既に含めていない場合だけ/)

  for (const guide of [downPayment, resale]) {
    assert.ok(!(phase21CostDecisionMatrices[guide.slug] && phase22BuyerDecisionMatrices[guide.slug]), `${guide.slug}: duplicate matrix owner`)
    const matrix = phase21CostDecisionMatrices[guide.slug] || phase22BuyerDecisionMatrices[guide.slug]
    const html = await readPage(guide.slug)
    assert.equal(matrix.rows.length, 3)
    assert.ok(html.includes(`data-phase21-cost-matrix="${guide.slug}"`), guide.slug)
    assert.ok(html.includes(matrix.heading), guide.slug)
    assert.match(html, /メーカー個別諸元/)
  }
})

test('condition and replacement pages give contract-backed decision tables', async () => {
  const condition = await readPage('used-car-condition-checklist')
  assert.match(condition, /data-phase-n-condition-decision/)
  for (const label of ['納車前修理を条件に進む', '現状渡しで価格調整', '購入を見送る']) assert.ok(condition.includes(label), label)
  assert.match(condition, /支払総額に含まれる修理は追加整備費へ重ねない/)
  assert.match(condition, /https:\/\/www\.aftc\.or\.jp\/contents\/am\/kiyaku\/chuuko\/hitsuyou\.html/)

  const replacement = await readPage('trade-in-vs-separate-sale')
  assert.match(replacement, /data-phase-n-trade-decision/)
  for (const label of ['購入側', '売却側', '日程と判断']) assert.ok(replacement.includes(label), label)
  assert.match(replacement, /売却代金を頭金と売却手取りの両方へ入れたりしません/)
  assert.match(replacement, /https:\/\/www\.jpuc\.or\.jp\/consultation\/article\//)
  assert.match(replacement, /https:\/\/www\.aftc\.or\.jp\/contents\/am\/kiyaku\/chuuko\/hitsuyou\.html/)
})
