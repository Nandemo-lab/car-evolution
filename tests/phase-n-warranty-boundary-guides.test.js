import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { phase21CostDecisionMatrices } from '../src/data/phase21-cost-decision-matrices.js'

test('warranty comparison uses the earlier calendar or mileage boundary without inventing repair cost', () => {
  const guide = carCostRound3Guides.find(row => row.slug === 'used-car-warranty-end-before-ownership-term')
  const matrix = phase21CostDecisionMatrices[guide.slug]
  assert.match(guide.method, /暦上の終了日/)
  assert.match(guide.method, /どちらか早い方/)
  assert.match(guide.scenario, /事前承認/)
  assert.match(guide.check, /車台番号/)
  assert.match(guide.worked, /約2\.08年/)
  assert.match(guide.worked, /約5\.42年/)
  assert.match(matrix.rows[2][1], /修理額ではない/)
})

test('estimate comparison separates included, required and optional pre-delivery costs', () => {
  const guide = buyerDecisionGuides.find(row => row.slug === 'used-car-estimate-repair-warranty-total')
  assert.match(guide.method, /三列に分けます/)
  assert.match(guide.method, /実施時期/)
  assert.match(guide.scenario, /事前承認/)
  assert.match(guide.decision, /リコール等の改修状況/)
  assert.equal(guide.related, '/used-car-contract-cancellation-timing.html')
})

test('generated purchase pages preserve the improved decision boundaries', async () => {
  const warranty = await readFile(new URL('../used-car-warranty-end-before-ownership-term.html', import.meta.url), 'utf8')
  const estimate = await readFile(new URL('../used-car-estimate-repair-warranty-total.html', import.meta.url), 'utf8')
  assert.match(warranty, /暦上の終了日/)
  assert.match(warranty, /約2\.08年/)
  assert.match(estimate, /三列に分けます/)
  assert.match(estimate, /used-car-contract-cancellation-timing\.html/)
})
