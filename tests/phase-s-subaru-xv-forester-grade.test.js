import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSSubaruXvForesterGradeSpecs as specs } from '../src/phase-s-subaru-xv-forester-grade-specs.js'

test('XV facelift and Forester trim values preserve their grade and cycle conditions', () => {
  const xv = specs['crosstrek:1']
  const forester = specs['forester:4']
  assert.equal(xv[0].length, 4465)
  assert.deepEqual(xv.slice(1, 3).map(row => row.length), [4485, 4485])
  assert.deepEqual(xv.map(row => row.fuelEconomy.kmPerL), [16.2, 15.8, 15.8, 19.2])
  assert.deepEqual(forester.map(row => [row.height, row.weight]), [[1715, 1520], [1730, 1530]])
  for (const [key, rows] of Object.entries(specs)) {
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
    const [model, generation] = key.split(':')
    const existing = availableComparisonSpecs(model, Number(generation))
    for (const row of rows) {
      assert.ok(existing.filter(previous => previous.id === row.id).length <= 1)
      assert.equal(existing.some(previous => previous.id !== row.id && previous.source === row.source && previous.grade === row.grade), false)
      assert.equal(row.fuelEconomy.cycle, 'JC08')
    }
  }
})
