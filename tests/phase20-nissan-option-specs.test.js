import test from 'node:test'
import assert from 'node:assert/strict'
import elgrand from '../src/cars/elgrand.js'
import { phase20NissanOptionSpecs } from '../src/phase20-nissan-option-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('E53 optional ProPILOT height is selectable without guessed mass or fuel', () => {
  const [option] = phase20NissanOptionSpecs['elgrand:3']
  assert.deepEqual(validateExactSpec(option, elgrand.generations[3], `elgrand:3:${option.id}`), [])
  const specs = availableComparisonSpecs('elgrand', 3)
  assert.equal(specs.filter(row => row.id === option.id).length, 1)
  const standard = specs.find(row => row.grade.includes('メーカーオプションなし'))
  assert.equal(standard.height - option.height, 5)
  assert.equal(option.weight, undefined)
  assert.equal(option.fuelEconomy, undefined)
  assert.match(option.grade, /プロパイロット 2\.0装備車/)
})
