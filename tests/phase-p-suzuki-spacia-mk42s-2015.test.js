import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phasePSuzukiSpaciaMk42s2015Specs } from '../src/phase-p-suzuki-spacia-mk42s-2015-specs.js'

test('2015 MK42S distinguishes X and T launch cycles, drives, and options from original MK32S', () => {
  const variants = phasePSuzukiSpaciaMk42s2015Specs['spacia:0']
  assert.deepEqual(variants.map(({ fuelEconomy }) => fuelEconomy.kmPerL), [32, 29, 26.8, 25.6])
  assert.deepEqual(variants.map(({ drive }) => drive), ['FF', '4WD', 'FF', '4WD'])
  assert.ok(variants.every(({ code, fuelEconomy, sourceCondition }) =>
    code === 'DAA-MK42S' && fuelEconomy.cycle === 'JC08' && sourceCondition.includes('標準車')))
  assert.ok(variants.every(({ weight, length, height }) =>
    weight === undefined && length === undefined && height === undefined))
  const registered = availableComparisonSpecs('spacia', 0)
  for (const spec of variants) assert.equal(registered.filter(row => row.id === spec.id).length, 1)
  assert.ok(registered.some(({ code }) => code === 'DBA-MK32S'))
  assert.ok(variants[0].sourceCondition.includes('30.6'))
})
