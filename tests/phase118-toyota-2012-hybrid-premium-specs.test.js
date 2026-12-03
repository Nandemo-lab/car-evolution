import test from 'node:test'
import assert from 'node:assert/strict'
import { phase118Toyota2012HybridPremiumSpecs } from '../src/phase118-toyota-2012-hybrid-premium-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2012 premium seat rows keep Toyota catalog grade, body and mass separate', () => {
  const verified = [
    ['alphard:1', 'ALPHARD', '10078533', 4870, 1830, 2190],
    ['alphard:1', 'ALPHARD', '10078521', 4885, 1840, 2200],
    ['vellfire:0', 'VELLFIRE', '10078526', 4870, 1830, 2190],
    ['vellfire:0', 'VELLFIRE', '10078520', 4885, 1840, 2200],
  ]
  for (const [key, model, number, length, width, weight] of verified) {
    const row = phase118Toyota2012HybridPremiumSpecs[key].find(x => x.source.endsWith(`/${number}/`))
    assert.ok(row, `${model} ${number}`)
    assert.equal(row.source, `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}_HYBRID/201209/${number}/`)
    assert.deepEqual([row.code, row.length, row.width, row.height, row.wheelbase,
      row.turningRadius, row.seats, row.weight, row.drive, row.fuelEconomy],
    ['DAA-ATH20W', length, width, 1905, 2950, 5.7, 7, weight, '4WD', { cycle: 'JC08', kmPerL: 16.2 }])
    const matches = availableComparisonSpecs(...key.split(':').map((part, index) => index ? Number(part) : part))
      .filter(x => x.code === row.code && x.length === length && x.width === width &&
        x.height === row.height && x.seats === row.seats && x.weight === weight && x.drive === row.drive)
    assert.deepEqual(matches.map(x => x.id), [row.id], `no duplicate numerical configuration: ${model} ${number}`)
  }
})
