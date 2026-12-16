import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { phase21CostDecisionMatrices } from '../src/data/phase21-cost-decision-matrices.js'

test('purchase guides compare distinct cash flows in visible source-backed tables', () => {
  const matrixGuides = [...carCostRound3Guides, ...buyerDecisionGuides.filter(guide => phase21CostDecisionMatrices[guide.slug])]
  assert.deepEqual(Object.keys(phase21CostDecisionMatrices).sort(), matrixGuides.map(guide => guide.slug).sort())
  for (const guide of matrixGuides) {
    const matrix = phase21CostDecisionMatrices[guide.slug]
    assert.equal(matrix.rows.length, 3)
    const html = readFileSync(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-phase21-cost-matrix="${guide.slug}"`))
    assert.ok(html.includes('メーカー公表値ではありません'))
    assert.ok(html.includes('/choose-two-vehicles.html?'))
    for (const [option, calculation, evidence] of matrix.rows) {
      assert.ok(option && calculation.length > 25 && evidence.length > 10, `${guide.slug}: substantive row`)
      assert.ok(html.includes(calculation) && html.includes(evidence), `${guide.slug}: row missing`)
    }
  }
  assert.ok(phase21CostDecisionMatrices['repair-before-selling-car-as-is-replacement-cost'].rows[1][1].includes('65万円－修理10万円＝手取り55万円'))
  assert.ok(phase21CostDecisionMatrices['used-car-delivery-cash-optional-insurance-loan'].rows[1][1].includes('40万円＋12万円＝52万円'))
  assert.ok(phase21CostDecisionMatrices['second-car-household-first-year-overlapping-cost'].rows[1][1].includes('18万円'))
  assert.ok(phase21CostDecisionMatrices['inspection-before-replacement-repair-or-sell'].rows[1][1].includes('82万円－車検12万円＝70万円'))
})
