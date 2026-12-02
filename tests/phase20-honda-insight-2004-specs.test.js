import test from 'node:test'
import assert from 'node:assert/strict'
import insight from '../src/cars/insight.js'
import { phase20HondaInsight2004Specs } from '../src/phase20-honda-insight-2004-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('the October 2004 ZE1 5MT uses its own type and certified fuel mode', () => {
  const [later] = phase20HondaInsight2004Specs['insight:0']
  assert.deepEqual(validateExactSpec(later, insight.generations[0], 'insight:0:2004-5mt'), [])
  const specs = availableComparisonSpecs('insight', 0)
  const original = specs.find(spec => spec.id === 'honda-199909-insight-5mt-ff')
  assert.equal(specs.filter(spec => spec.id === later.id).length, 1)
  assert.notEqual(later.code, original.code)
  assert.deepEqual(comparableFuelEconomy(later, original), { cycle: '10・15', difference: 1 })
  assert.equal(later.weight, original.weight)
})
