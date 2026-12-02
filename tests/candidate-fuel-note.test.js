import test from 'node:test'
import assert from 'node:assert/strict'
import { candidateFuelNote } from '../src/candidate-fuel-note.js'

const grade = (powertrain, cycle = 'WLTC') => ({ powertrain, fuelEconomy: { cycle, kmPerL: 18 } })

test('same WLTC mode alone cannot justify a common gasoline price across diesel and gas', () => {
  const note = candidateFuelNote([grade('2.0L ガソリン'), grade('2.2L ディーゼル')], 'WLTC')
  assert.match(note, /全車WLTC方式/)
  assert.match(note, /ディーゼル車/)
  assert.match(note, /共通の燃料単価で購入費用の順位を付けられません/)
})

test('plug-in and old test cycles do not look like comparable running costs', () => {
  assert.match(candidateFuelNote([grade('ガソリン'), grade('プラグインハイブリッド')], 'WLTC'), /プラグイン車/)
  assert.match(candidateFuelNote([grade('ガソリン', '10・15'), grade('ガソリン', '10・15')], '10・15'), /旧10・15モード/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade('ガソリン', 'JC08')], null), /測定方式や公表値が揃わない/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade('ハイブリッド')], 'WLTC'), /年間走行距離を入力/)
  assert.match(candidateFuelNote([grade('ガソリン'), grade(undefined)], 'WLTC'), /動力方式が確認できません/)
})
