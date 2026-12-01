import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { phase10ContinuationCatalogSpecs } from '../src/phase10-continuation-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('dated CR-V hybrid is a separate fifth-generation type and powertrain', () => {
  const row = phase10ContinuationCatalogSpecs['cr-v:4'][0]
  const available = availableComparisonSpecs('cr-v', 4)
  assert.equal(available.find(spec => spec.id === row.id), row)
  assert.equal(row.code, '6AA-RT5')
  assert.equal(row.seats, 5)
  assert.equal(row.drive, 'FF')
  assert.equal(row.weight, 1610)
  assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: 21.2 })
  assert.notEqual(available.find(spec => spec.code === 'DBA-RW1')?.id, row.id)
  assert.match(row.source, /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/CR-V\/201808\/P33\.pdf#page=1$/)
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('CR-V hybrid can be found and restored without borrowing the gasoline grade', () => {
  const car = cars.find(item => item.slug === 'cr-v')
  const row = phase10ContinuationCatalogSpecs['cr-v:4'][0]
  const selected = { car, index: 4, generation: car.generations[4], specId: row.id }
  const gasoline = { car, index: 4, generation: car.generations[4], specId: 'honda-201808-crv-ex-ff-five' }
  assert.deepEqual(parseComparisonQuery(comparisonQuery(selected, gasoline), cars).map(item => item.specId), [row.id, gasoline.specId])
  assert.equal(filterVerifiedVehicles(verifiedVehicleRows(cars), { vehicleQuery: 'RT5' }).some(item => item.spec.id === row.id), true)
})
