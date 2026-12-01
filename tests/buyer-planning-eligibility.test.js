import test from 'node:test'
import assert from 'node:assert/strict'
import { planningEligibility } from '../src/buyer-planning-ui.js'

const row = (name, cycle, kmPerL, powertrain = 'ガソリン') => ({
  car: { vehicleName: name }, spec: { grade: '2020年 X FF', fuelEconomy: cycle ? { cycle, kmPerL } : undefined, powertrain },
})

test('a one-car or unsupported-grade journey explains the next action before asking for prices', () => {
  assert.match(planningEligibility([row('ノア', 'WLTC', 15)]), /2台以上/)
  assert.match(planningEligibility([row('ノア', 'WLTC', 15), row('セレナ', null, null)]), /セレナ.*候補を変更/)
  assert.match(planningEligibility([row('ノア', 'WLTC', 15), row('プリウス', 'WLTC', 25, 'プラグインハイブリッド')]), /プリウス.*見積・ローン/)
})

test('mixed test cycles are rejected even when both figures exist, while a matching pair remains available', () => {
  assert.match(planningEligibility([row('ノア', 'JC08', 16), row('ヴォクシー', 'WLTC', 15)]), /JC08とWLTC/)
  assert.equal(planningEligibility([row('ノア', 'JC08', 16), row('ヴォクシー', 'JC08', 14.8)]), null)
})
