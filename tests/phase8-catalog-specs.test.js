import test from 'node:test'
import assert from 'node:assert/strict'
import nOne from '../src/cars/n-one.js'
import insight from '../src/cars/insight.js'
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
    // Later, source-backed configurations may extend this generation.
    assert.ok(verifiedVehicleRows([car]).filter(item => item.index === index).length >= 2)
  }
  const selected = [0, 1].map(index => ({ car, generation: car.generations[index], index, specId: phase8CatalogSpecs[`n-one:${index}`][0].id }))
  assert.deepEqual(parseComparisonQuery(comparisonQuery(...selected), [car]).map(row => row.specId), selected.map(row => row.specId))
  assert.notEqual(phase8CatalogSpecs['n-one:0'][0].fuelEconomy.cycle, phase8CatalogSpecs['n-one:1'][0].fuelEconomy.cycle)
})

test('all four INSIGHT body and powertrain generations retain distinct official configurations', () => {
  const car = { ...insight, slug: 'insight' }
  const rows = [0, 1, 2, 3].map(index => {
    const key = `insight:${index}`
    const [row] = phase8CatalogSpecs[key]
    assert.deepEqual(validateExactSpec(row, car.generations[index], key), [])
    assert.equal(availableComparisonSpecs('insight', index).find(spec => spec.id === row.id), row)
    assert.ok(verifiedVehicleRows([car]).filter(item => item.index === index).length >= (index === 3 ? 1 : 2))
    return row
  })
  assert.deepEqual(rows.map(row => row.code), ['HN-ZE1', 'DAA-ZE2', '6AA-ZE4', 'ZAA-RM7'])
  assert.deepEqual(rows.map(row => row.seats), [2, 5, 5, 5])
  assert.deepEqual(rows.map(row => row.fuelEconomy?.cycle), ['10・15', 'JC08', 'WLTC', undefined])
  const selected = rows.slice(0, 2).map((row, index) => ({ car, generation: car.generations[index], index, specId: row.id }))
  assert.deepEqual(parseComparisonQuery(comparisonQuery(...selected), [car]).map(row => row.specId), selected.map(row => row.specId))
})
