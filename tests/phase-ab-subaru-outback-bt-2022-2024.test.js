import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseABSubaruOutbackBt2022To2024Specs } from '../src/phase-ab-subaru-outback-bt-2022-2024-specs.js'

test('BT Outback year and trim variation is preserved', () => {
  const rows = phaseABSubaruOutbackBt2022To2024Specs['legacy:6']
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(row => row.height), [1675, 1670, 1675, 1675])
  assert.deepEqual(rows.map(row => row.weight), [1690, 1680, 1690, 1690])
  assert.equal(new Set(rows.map(row => row.source)).size, 4)
  assert.ok(rows[2].sourceCondition.includes('広角単眼カメラ'))
})
