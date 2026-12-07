import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSSubaruForester2020HybridSpecs as subaru } from '../src/phase-s-subaru-forester-2020-hybrid-specs.js'

test('2020 hybrid Forester Advance retains its 18-inch and mass condition', () => {
  assert.deepEqual(subaru['forester:4'].map(row => [row.height, row.weight]), [[1715, 1640]])
  for (const [model, generation, rows] of [['forester', 4, subaru['forester:4']]]) {
    const previous = availableComparisonSpecs(model, generation)
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
    for (const row of rows) {
      assert.ok(previous.filter(entry => entry.id === row.id).length <= 1)
      assert.equal(previous.some(entry => entry.id !== row.id && entry.source === row.source && entry.grade === row.grade), false)
    }
  }
})
