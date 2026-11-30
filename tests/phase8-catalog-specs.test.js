import test from 'node:test'
import assert from 'node:assert/strict'
import nOne from '../src/cars/n-one.js'
import { phase8CatalogSpecs } from '../src/phase8-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

test('two N-ONE generations have dated, distinct grades and official values', () => {
  const car = { ...nOne, slug: 'n-one' }
  for (const [index, key] of ['n-one:0', 'n-one:1'].entries()) {
    const [row] = phase8CatalogSpecs[key]
    assert.deepEqual(validateExactSpec(row, car.generations[index], key), [])
    assert.equal(availableComparisonSpecs('n-one', index).find(spec => spec.id === row.id), row)
    assert.equal(verifiedVehicleRows([car]).filter(item => item.index === index).length, 1)
  }
  const selected = [0, 1].map(index => ({ car, generation: car.generations[index], index, specId: phase8CatalogSpecs[`n-one:${index}`][0].id }))
  assert.deepEqual(parseComparisonQuery(comparisonQuery(...selected), [car]).map(row => row.specId), selected.map(row => row.specId))
  assert.notEqual(phase8CatalogSpecs['n-one:0'][0].fuelEconomy.cycle, phase8CatalogSpecs['n-one:1'][0].fuelEconomy.cycle)
})
