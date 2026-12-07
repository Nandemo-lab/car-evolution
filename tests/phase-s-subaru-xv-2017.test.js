import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSSubaruXv2017Specs } from '../src/phase-s-subaru-xv-2017-specs.js'

test('2017 XV 2.0i-S keeps a distinct grade condition from 2.0i-L', () => {
  const [row] = phaseSSubaruXv2017Specs['crosstrek:1']
  const current = availableComparisonSpecs('crosstrek', 1)
  const lower = current.find(previous => previous.id === 'subaru-xv-201705-20il-awd')
  assert.ok(lower)
  assert.equal(row.code, lower.code)
  assert.equal(row.weight - lower.weight, 20)
  assert.equal(row.fuelEconomy.cycle, 'JC08')
  assert.equal(row.tireSize, '225/55R18')
  assert.ok(current.filter(previous => previous.id === row.id).length <= 1)
  assert.equal(current.some(previous => previous.id !== row.id && previous.source === row.source && previous.grade === row.grade), false)
})
