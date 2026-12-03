import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('November 2026 e-POWER 2WD buyer choice keeps eight and seven seats and exact price difference', () => {
  const guide = gradeDecisionGuides.find(g => g.slug === 'serena-c28-2026-luxion-vs-highwaystar')
  assert.ok(guide)
  assert.ok(guide.sources.some(([, url]) => url.endsWith('/261105-01-j')))
  assert.equal(4_797_100 - 3_822_500, 974_600)
  assert.match(guide.answer, /ハイウェイスターVは8人・3,822,500円、LUXIONは7人・4,797,100円/)
  assert.match(guide.inspection, /8人乗る日があるならLUXIONはその日の候補から外します/)
  assert.match(guide.decision, /保険、保証と整備を別々に加えた同条件の支払総額/)
  const html = readFileSync(new URL('../serena-c28-2026-luxion-vs-highwaystar.html', import.meta.url), 'utf8')
  assert.match(html, /税込本体差974,600円/)
  assert.match(html, /serena-c28-highwaystar-v-2023-vs-2026-fuel-option\.html/)
})
