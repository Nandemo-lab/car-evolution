import test from 'node:test'
import assert from 'node:assert/strict'
import { candidateFuelNote } from '../src/candidate-fuel-note.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const grade = (powertrain, cycle = 'WLTC') => ({ powertrain, fuelEconomy: { cycle, kmPerL: 18 } })

test('same WLTC mode alone cannot justify a common gasoline price across diesel and gas', () => {
  const note = candidateFuelNote([grade('2.0L ガソリン'), grade('2.2L ディーゼル')], 'WLTC')
  assert.match(note, /全車WLTC方式/)
  assert.match(note, /ディーゼル車/)
  assert.match(note, /共通の燃料単価で購入費用の順位を付けられません/)
})

test('official CX-5 light-oil specification cannot be priced as gasoline', () => {
  const diesel = availableComparisonSpecs('cx-5', 0).find(spec => spec.powertrain?.includes('軽油') && spec.fuelEconomy?.cycle === 'WLTC')
  assert.ok(diesel)
  assert.match(candidateFuelNote([grade('2.0L ガソリン'), diesel], 'WLTC'), /ディーゼル車.*共通の燃料単価で購入費用の順位を付けられません/)
})

test('official Forester premium and other gasoline grades cannot share one litre price', () => {
  const specs = availableComparisonSpecs('forester', 3)
  const premium = specs.find(spec => /無鉛プレミアム/.test(spec.powertrain || '') && spec.fuelEconomy?.cycle === 'JC08')
  const other = specs.find(spec => /ガソリン/.test(spec.powertrain || '') && !/プレミアム/.test(spec.powertrain) && spec.fuelEconomy?.cycle === 'JC08')
  assert.ok(premium && other)
  assert.match(candidateFuelNote([premium, other], 'JC08'), /プレミアムガソリン指定.*共通の燃料単価では費用を比較できません/)
  assert.match(candidateFuelNote([premium, premium], 'JC08'), /年間走行距離を入力/)
})

test('a published engine and transmission without stated fuel type cannot receive a shared fuel price', () => {
  const unspecified = availableComparisonSpecs('levorg', 0).find(spec =>
    spec.powertrain === '1.6L 直噴ターボ' && spec.fuelEconomy?.cycle === 'JC08')
  assert.ok(unspecified)
  assert.match(candidateFuelNote([grade('ガソリン', 'JC08'), unspecified], 'JC08'), /燃料種が明示されていません/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade('SPORT HYBRID i-MMD')], 'WLTC'), /年間走行距離を入力/)
})

test('plug-in and old test cycles do not look like comparable running costs', () => {
  assert.match(candidateFuelNote([grade('ガソリン'), grade('プラグインハイブリッド')], 'WLTC'), /プラグイン車/)
  assert.match(candidateFuelNote([grade('ガソリン', '10・15'), grade('ガソリン', '10・15')], '10・15'), /旧10・15モード/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade('ガソリン', 'JC08')], null), /測定方式や公表値が揃わない/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade('ハイブリッド')], 'WLTC'), /年間走行距離を入力/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade(undefined)], 'WLTC'), /動力方式が確認できません/)
})
