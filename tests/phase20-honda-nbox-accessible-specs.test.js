import test from 'node:test'
import assert from 'node:assert/strict'
import nbox from '../src/cars/n-box.js'
import { phase20HondaNboxAccessibleSpecs } from '../src/phase20-honda-nbox-accessible-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2024 N-BOX slope FF uses its own certified mass and fuel column', () => {
  const [slope] = phase20HondaNboxAccessibleSpecs['n-box:2']
  assert.deepEqual(validateExactSpec(slope, nbox.generations[2], 'n-box:2:slope'), [])
  const specs = availableComparisonSpecs('n-box', 2)
  const regular = specs.find(candidate => candidate.id === 'honda-202310-nbox-standard-ff')
  assert.equal(specs.filter(candidate => candidate.id === slope.id).length, 1)
  assert.equal(slope.weight - regular.weight, 50)
  assert.deepEqual(comparableFuelEconomy(slope, regular), {
    cycle: 'WLTC', difference: -0.5,
  })
  assert.equal(slope.turningRadius, undefined)
})
