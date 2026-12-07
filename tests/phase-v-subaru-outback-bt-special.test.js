import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseVSubaruOutbackBtSpecialSpecs } from '../src/phase-v-subaru-outback-bt-special-specs.js'

test('BT special grades identify their own release and catalog', () => {
  const rows = phaseVSubaruOutbackBtSpecialSpecs['legacy:6']
  assert.equal(rows.length, 2)
  assert.notEqual(rows[0].source, rows[1].source)
  assert.notEqual(rows[0].releaseSource, rows[1].releaseSource)
  assert.ok(rows[0].sourceCondition.includes('メーカーオプション'))
  assert.ok(rows.every(row => row.code === '4BA-BT5' && row.weight === 1690))
})
