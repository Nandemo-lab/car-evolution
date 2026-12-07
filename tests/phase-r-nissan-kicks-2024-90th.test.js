import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRNissanKicks202490thSpecs } from '../src/phase-r-nissan-kicks-2024-90th-specs.js'

test('2024 Kicks anniversary configurations have official dedicated equipment and drive-specific figures', () => {
  const [ff, awd] = phaseRNissanKicks202490thSpecs['kicks:0']
  assert.deepEqual([ff.code, awd.code], ['6AA-RP15', '6AA-SNP15'])
  assert.deepEqual([ff.weight, awd.weight], [1360, 1480])
  assert.deepEqual([ff.fuelEconomy.kmPerL, awd.fuelEconomy.kmPerL], [23.0, 19.2])
  assert.match(ff.sourceCondition, /ヒーター.*寒冷地仕様.*ルームミラー/)
  const baseline = availableComparisonSpecs('kicks', 0)
  for (const row of [ff, awd]) {
    assert.ok(baseline.filter(previous => previous.id === row.id).length <= 1)
    assert.equal(baseline.some(previous => previous.id !== row.id && previous.sourceTableColumn === row.sourceTableColumn), false)
    assert.match(row.equipmentSource, /kicks_90th_specsheet.pdf#page=1/)
  }
})
