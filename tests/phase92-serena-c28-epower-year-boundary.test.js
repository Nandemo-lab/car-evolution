import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase13SeatDriveThird } from '../src/data/phase13-seat-drive-third.js'
import { phase69SerenaXvPackageGuide } from '../src/data/phase69-serena-xv-package-guide.js'

test('C28 e-POWER X retains model-year WLTC instead of inheriting one value from GC28', () => {
  const specs = availableComparisonSpecs('serena', 5)
  const original = specs.find(s => s.id === 'nissan-202304-serena-epower-x-ff-eight')
  const revised = specs.find(s => s.id === 'nissan-202602-serena-c28-epower-x-2wd')
  assert.equal(original.code, revised.code)
  assert.equal(original.seats, revised.seats)
  assert.equal(original.weight, revised.weight)
  assert.notEqual(original.source, revised.source)
  assert.deepEqual([original.fuelEconomy.kmPerL, revised.fuelEconomy.kmPerL], [20.6, 20.3])
  assert.deepEqual(comparableFuelEconomy(original, revised), { cycle: 'WLTC', difference: 0.3 })
  const guide = phase13SeatDriveThird.find(g => g.slug === 'serena-c28-epower-x-2023-vs-2026-fuel-equipment')
  assert.deepEqual([guide.left, guide.right], [original.id, revised.id])
  assert.ok(phase69SerenaXvPackageGuide.sources.some(([, url]) => url.includes('20221128/serena_specsheet.pdf#page=3')))
})
