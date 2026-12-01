import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { phase10CatalogSpecs } from '../src/phase10-catalog-specs.js'
import { phase10MoreCatalogSpecs } from '../src/phase10-more-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('dated Nissan catalogs cover both Roox generations with distinct type codes', () => {
  assert.deepEqual(Object.keys(phase10CatalogSpecs).sort(), ['roox:0', 'roox:1'])
  for (const [key, [row]] of Object.entries(phase10CatalogSpecs)) {
    const [slug, textIndex] = key.split(':')
    const index = Number(textIndex)
    assert.equal(availableComparisonSpecs(slug, index).find(spec => spec.id === row.id), row)
    assert.equal(row.seats, 4)
    assert.match(row.source, /^https:\/\/history\.nissan\.co\.jp\/ARCHIVES\/PDF\/ROOX\/BA[12]\/20\d{6}\/roox_specsheet\.pdf#page=[23]$/)
  }
  assert.equal(phase10CatalogSpecs['roox:0'][0].fuelEconomy, undefined)
  assert.deepEqual(phase10CatalogSpecs['roox:1'][0].fuelEconomy, { cycle: 'WLTC', kmPerL: 21 })
  assert.equal(verifiedVehicleRows(cars).length, 603)
})

test('a saved comparison link restores the exact Roox B4 and BB catalog grades', () => {
  const car = cars.find(item => item.slug === 'roox')
  const selected = [0, 1].map(index => ({ car, index, generation: car.generations[index], specId: phase10CatalogSpecs[`roox:${index}`][0].id }))
  assert.deepEqual(parseComparisonQuery(comparisonQuery(...selected), cars).map(item => item.specId), selected.map(item => item.specId))
})

test('FJ and Super-ONE retain their exact maker specifications without treating EV range as fuel economy', () => {
  assert.deepEqual(Object.keys(phase10MoreCatalogSpecs).sort(), ['land-cruiser-fj:0', 'super-one:0'])
  for (const [key, [row]] of Object.entries(phase10MoreCatalogSpecs)) {
    const [slug, textIndex] = key.split(':')
    const index = Number(textIndex)
    assert.equal(availableComparisonSpecs(slug, index).find(spec => spec.id === row.id), row)
    assert.ok(row.length > 3500 && row.width > 1500 && row.turningRadius > 5)
  }
  assert.deepEqual(phase10MoreCatalogSpecs['land-cruiser-fj:0'][0].fuelEconomy, { cycle: 'WLTC', kmPerL: 8.7 })
  assert.equal(phase10MoreCatalogSpecs['land-cruiser-fj:0'][0].code, '3BA-TRJ240W-GGTPK')
  assert.equal(phase10MoreCatalogSpecs['super-one:0'][0].fuelEconomy, undefined)
  assert.equal(verifiedVehicleRows(cars).length, 603)
})
