import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseVNissanKicksP15LaunchSpecs } from '../src/phase-v-nissan-kicks-p15-launch-specs.js'

test('2020 P15 launch does not inherit 2022 RP15 motor and height', () => {
  const rows = phaseVNissanKicksP15LaunchSpecs['kicks:0']
  assert.equal(rows.length, 2)
  for (const row of rows) {
    assert.equal(row.code, '6AA-P15')
    assert.equal(row.height, 1610)
    assert.equal(row.weight, 1350)
    assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: 21.6 })
    assert.match(row.powertrain, /EM57/)
  }
  const existing = availableComparisonSpecs('kicks', 0)
  assert.equal(existing.some(row => row.id === rows[0].id && row.source !== rows[0].source), false)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, 2)
})
