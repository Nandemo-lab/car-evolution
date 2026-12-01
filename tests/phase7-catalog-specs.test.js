import test from 'node:test'
import assert from 'node:assert/strict'
import { phase7CatalogSpecs } from '../src/phase7-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const slugs = ['cr-v', 'stepwgn', 'elgrand', 'cx-5', 'n-box', 'tanto', 'vezel', 'move']
const cars = await Promise.all(slugs.map(async slug => ({ ...(await import(`../src/cars/${slug}.js`)).default, slug })))

test('thirteen official columns fill previously empty model generations without inferred options', () => {
  const entries = Object.entries(phase7CatalogSpecs)
  assert.equal(entries.flatMap(([, specs]) => specs).length, 13)
  assert.equal(new Set(entries.map(([key]) => key)).size, 13)
  for (const [key, [spec]] of entries) {
    const [slug, generationIndex] = key.split(':')
    const car = cars.find(item => item.slug === slug)
    assert.deepEqual(validateExactSpec(spec, car.generations[Number(generationIndex)], key), [])
    assert.equal(availableComparisonSpecs(slug, Number(generationIndex))[0], spec)
  }
  assert.equal(phase7CatalogSpecs['cx-5:0'][0].weight, undefined, 'optional tyre and equipment conditions do not fix Mazda mass')
  assert.equal(phase7CatalogSpecs['stepwgn:5'][0].weight, undefined, 'Honda 7/8-seat options do not fix mass')
})

test('new minivan and SUV generations enter filter and shared comparison', () => {
  const all = verifiedVehicleRows(cars)
  const spacious = filterVerifiedVehicles(all, { seats: 7, lengthMax: 4900, widthMax: 1800 })
  assert.ok(spacious.some(row => row.car.slug === 'stepwgn' && row.spec.id === 'honda-202205-ehev-air-ff-seven'))
  const left = cars.find(car => car.slug === 'cr-v')
  const right = cars.find(car => car.slug === 'cx-5')
  const selected = [
    { car: left, generation: left.generations[4], index: 4, specId: phase7CatalogSpecs['cr-v:4'][0].id },
    { car: right, generation: right.generations[0], index: 0, specId: phase7CatalogSpecs['cx-5:0'][0].id },
  ]
  assert.deepEqual(parseComparisonQuery(comparisonQuery(...selected), cars).map(item => item.specId), selected.map(item => item.specId))
})
