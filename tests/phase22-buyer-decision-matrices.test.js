import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { phase22BuyerDecisionMatrices } from '../src/data/phase22-buyer-decision-matrices.js'

test('fourteen buyer guides show distinct scenarios and contract evidence alongside official vehicle rows', () => {
  const entries = Object.entries(phase22BuyerDecisionMatrices)
  assert.equal(entries.length, 14)
  assert.equal(new Set(entries.map(([, matrix]) => matrix.heading)).size, 14)
  for (const [slug, matrix] of entries) {
    const guide = buyerDecisionGuides.find(item => item.slug === slug)
    assert.ok(guide)
    assert.equal(matrix.rows.length, 3)
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-phase21-cost-matrix="${slug}"`))
    assert.ok(html.includes('メーカー公表値ではありません'))
    assert.ok(html.includes('左のメーカー個別諸元') && html.includes('右のメーカー個別諸元'))
    for (const [choice, calculation, evidence] of matrix.rows) {
      assert.ok(choice && calculation.length > 25 && evidence.length > 10, `${slug}: missing decision content`)
      assert.ok(html.includes(calculation) && html.includes(evidence), `${slug}: invisible decision`)
    }
  }
  assert.ok(phase22BuyerDecisionMatrices['alphard-40-z-2025-gas-hev-used-five-year-cost'].rows[1][1].includes('約64007円'))
  assert.ok(phase22BuyerDecisionMatrices['car-loan-three-five-ten-year-ownership'].rows[0][1].includes('250万/260万円'))
  assert.ok(phase22BuyerDecisionMatrices['used-car-estimate-repair-warranty-total'].rows[1][1].includes('235万円＋別途整備20万円＝納車時255万円'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-1997-rs-mt-vs-at-twin-turbo-used-budget'].rows[2][1].includes('推測額'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-1997-lx-ff-vs-4wd-winter-used-budget'].rows[2][1].includes('70kg差'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-1998-wagon-tsr-vs-b4-rs-body-garage-budget'].rows[2][1].includes('50kg差'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-1998-250t-ep-suspension-vs-250tb-roof-turn-budget'].rows[2][1].includes('20mm/0.1m差'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-2001-tsr-na-vs-gt-turbo-at-used-budget'].rows[2][1].includes('155ps/260ps'))
  assert.ok(phase22BuyerDecisionMatrices['legacy-2001-brighton-vs-250s-fuel-type-used-budget'].rows[2][1].includes('年間使用量'))
})
