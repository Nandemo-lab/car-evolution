import test from 'node:test'
import assert from 'node:assert/strict'
import prius from '../src/cars/prius.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('1997 PRIUS launch fuel value compares only in the matching 10・15 cycle', () => {
  const specs = availableComparisonSpecs('prius', 0)
  const launch = specs.find(row => row.grade.startsWith('1997年12月 '))
  const improved = specs.find(row => row.grade.startsWith('2000年5月 S '))
  assert.deepEqual(validateExactSpec(launch, prius.generations[0], 'prius:0:launch'), [])
  assert.deepEqual(launch.fuelEconomy, { cycle: '10・15', kmPerL: 28 })
  assert.equal(comparableFuelEconomy(launch, improved).difference, -1)
})
