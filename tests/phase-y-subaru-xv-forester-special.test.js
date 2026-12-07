import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseYSubaruXvForesterSpecialSpecs } from '../src/phase-y-subaru-xv-forester-special-specs.js'

test('special grade roof, wheel, and trim conditions are individually sourced', () => {
  const [style, smart] = phaseYSubaruXvForesterSpecialSpecs['crosstrek:1']
  const [forester] = phaseYSubaruXvForesterSpecialSpecs['forester:4']
  assert.deepEqual([style.height, smart.height, forester.height], [1575, 1550, 1730])
  assert.deepEqual([style.weight, smart.weight, forester.weight], [1550, 1530, 1630])
  assert.equal(forester.tireSize, '225/55R18')
  assert.equal(new Set([style.source, smart.source, forester.source]).size, 3)
  assert.ok([style, smart, forester].every(row => row.releaseSource))
})
