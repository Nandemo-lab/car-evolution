import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSNissanKicks90th2024Specs as nissan } from '../src/phase-s-nissan-kicks-90th-2024-specs.js'
import { phaseSSubaruForester2020HybridSpecs as subaru } from '../src/phase-s-subaru-forester-2020-hybrid-specs.js'

test('90th edition and hybrid Forester retain measured variant conditions', () => {
  assert.deepEqual(nissan['kicks:0'].map(row => row.fuelEconomy.kmPerL), [23.0, 19.2])
  assert.deepEqual(subaru['forester:4'].map(row => [row.height, row.weight]), [[1715, 1620], [1715, 1640], [1730, 1630]])
  for (const [model, generation, rows] of [['kicks', 0, nissan['kicks:0']], ['forester', 4, subaru['forester:4']]]) {
    const previous = availableComparisonSpecs(model, generation)
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
    for (const row of rows) {
      assert.ok(previous.filter(entry => entry.id === row.id).length <= 1)
      assert.equal(previous.some(entry => entry.id !== row.id && entry.source === row.source && entry.grade === row.grade), false)
    }
  }
})
