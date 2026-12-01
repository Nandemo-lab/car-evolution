import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { suzukiCatalogSpecs } from '../src/suzuki-catalog-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { findModelDestinations } from '../src/model-finder.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('22 separate Suzuki grade columns have an exact model, drive and WLTC value', () => {
  const rows = Object.entries(suzukiCatalogSpecs).flatMap(([key, specs]) => {
    const [slug, number] = key.split(':')
    const generation = cars.find(car => car.slug === slug)?.generations[Number(number)]
    assert.ok(generation, key)
    for (const spec of specs) {
      assert.deepEqual(validateExactSpec(spec, generation, key), [])
      assert.ok(spec.source.includes('suzuki_digital_library/pdf/1_auto/'))
      assert.equal(spec.fuelEconomy.cycle, 'WLTC')
      assert.ok(availableComparisonSpecs(slug, Number(number)).includes(spec))
    }
    return specs.map(spec => ({ slug, spec }))
  })
  assert.equal(rows.length, 22)
  assert.equal(new Set(rows.map(({ slug, spec }) => `${slug}:${spec.sourceColumn}`)).size, 22)
  assert.equal(verifiedVehicleRows(cars).length, 590)
  assert.deepEqual(rows.reduce((counts, { slug }) => ({ ...counts, [slug]: (counts[slug] || 0) + 1 }), {}),
    { 'wagon-r-smile': 4, hustler: 8, spacia: 4, solio: 6 })
  for (const { spec } of rows) {
    assert.ok(spec.grade.includes(spec.sourceColumn.split(' / ')[0]))
    assert.equal(spec.drive === 'FF' ? '2WD' : spec.drive, spec.sourceColumn.split(' / ')[1])
  }
})

test('Suzuki grade sources cannot attest a sibling model or another drive', () => {
  const spec = suzukiCatalogSpecs['spacia:2'][0]
  const generation = cars.find(car => car.slug === 'spacia').generations[2]
  assert.ok(validateExactSpec({ ...spec, source: suzukiCatalogSpecs['hustler:1'][0].source }, generation, 'spacia:2:bad').some(error => error.includes('table model')))
  assert.ok(validateExactSpec({ ...spec, sourceColumn: 'HYBRID X / 4WD / ZXB' }, generation, 'spacia:2:bad').some(error => error.includes('grade or drive')))
})

test('Suzuki exact grades flow through search, multi-filter, shared comparison and fuel trial', () => {
  const smile = cars.find(car => car.slug === 'wagon-r-smile')
  const spacia = cars.find(car => car.slug === 'spacia')
  assert.equal(findModelDestinations(cars, 'MX91S')[0].href, '/cars/wagon-r-smile.html')
  assert.equal(findModelDestinations(cars, 'MK94S')[0].href, '/cars/spacia.html')
  const rows = filterVerifiedVehicles(verifiedVehicleRows(cars),
    { maker: 'スズキ', seats: 4, drive: '4WD', slidingDoors: true, widthMax: 1475, yearMin: 2023 })
  assert.ok(rows.some(row => row.car.slug === 'spacia' && row.spec.id === '2023-hybrid-g-4wd'))
  assert.ok(rows.every(row => row.spec.slidingDoors && row.spec.width <= 1475))
  const left = { car: smile, generation: smile.generations[0], index: 0, specId: '2021-hybrid-x-ff' }
  const right = { car: spacia, generation: spacia.generations[2], index: 2, specId: '2023-hybrid-x-4wd' }
  assert.deepEqual(parseComparisonQuery(comparisonQuery(left, right), cars).map(s => s.specId), [left.specId, right.specId])
  const a = availableComparisonSpecs('wagon-r-smile', 0)[0]
  const b = availableComparisonSpecs('spacia', 2)[0]
  assert.equal(comparableFuelEconomy(a, b).difference, 1.2)
})
