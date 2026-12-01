import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { phase5CatalogSpecs } from '../src/phase5-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { parkingClearance } from '../src/parking-clearance.js'
import { annualFuelComparison } from '../src/vehicle-running-cost.js'
import { findModelDestinations } from '../src/model-finder.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('147 newly published grade sources remain unique and address the selected car and month', () => {
  const sources = new Set()
  let count = 0
  const names = { yaris: ['YARIS', 'VITZ'], 'corolla-cross': ['COROLLA_CROSS'] }
  for (const [key, specs] of Object.entries(phase5CatalogSpecs)) {
    const [slug, index] = key.split(':')
    const generation = cars.find(car => car.slug === slug)?.generations[Number(index)]
    assert.ok(generation, key)
    for (const spec of specs) {
      count++
      const match = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z0-9_]+)\/(\d{4})(\d{2})\/\d+\/$/.exec(spec.source)
      assert.ok(match, spec.source)
      assert.ok((names[slug] ?? [slug.toUpperCase()]).includes(match[1]), spec.source)
      assert.ok(spec.grade.startsWith(`${match[2]}年${Number(match[3])}月 `), spec.grade)
      assert.ok(generation.code.includes(spec.code.split('-').at(-1)) || generation.comparisonCodes?.includes(spec.code.split('-').at(-1)), spec.code)
      assert.ok(!sources.has(spec.source), spec.source)
      sources.add(spec.source)
      assert.equal(availableComparisonSpecs(slug, Number(index)).find(item => item.id === spec.id), spec)
    }
  }
  assert.equal(count, 147)
  assert.ok(verifiedVehicleRows(cars).length >= 609)
})

test('new configurations add a measured difference rather than only a later catalog URL', () => {
  const signature = (slug, spec) => {
    const grade = spec.grade.replace(/^\d{4}年\d{1,2}月\s*/, '').normalize('NFKC')
      .replace(/ハイブリッド|ガソリン|ターボ|FF|2WD|4WD|E-Four|・?\d+人乗り|\s+/g, '')
    return JSON.stringify([slug, spec.code, grade, spec.length, spec.width, spec.height,
      spec.wheelbase, spec.seats, spec.weight, spec.fuelEconomy ?? null])
  }
  for (const [key, additions] of Object.entries(phase5CatalogSpecs)) {
    const [slug, index] = key.split(':')
    const prior = availableComparisonSpecs(slug, Number(index)).filter(spec => !additions.includes(spec))
    const seen = new Set(prior.map(spec => signature(slug, spec)))
    for (const spec of additions) {
      const measured = signature(slug, spec)
      assert.ok(!seen.has(measured), `${key}: ${spec.source} duplicates an unchanged grade`)
      seen.add(measured)
      if (spec.powertrain) {
        if (spec.powertrain.includes('ハイブリッド')) {
          assert.match(spec.powertrain, /ハイブリッド/)
          assert.match(spec.code, /^(?:DAA|6AA)-/)
        } else {
          assert.match(spec.powertrain, /ガソリン/)
          assert.match(spec.code, /^(?:4BA|5BA)-/)
          assert.ok((spec.powertrainSource ?? spec.source)?.includes('toyota.jp/'))
        }
      }
    }
  }
})

test('changed Sienta WLTC grade flows through comparison, parking and annual fuel trial', () => {
  const sienta = cars.find(car => car.slug === 'sienta')
  const before = availableComparisonSpecs('sienta', 2).find(row => row.id === 'catalog-202405-10153425')
  const after = availableComparisonSpecs('sienta', 2).find(row => row.id === 'catalog-202508-10159496')
  assert.deepEqual([before.fuelEconomy, after.fuelEconomy], [
    { cycle: 'WLTC', kmPerL: 28.2 }, { cycle: 'WLTC', kmPerL: 27.6 },
  ])
  const selection = { car: sienta, generation: sienta.generations[2], index: 2, specId: after.id }
  const parsed = parseComparisonQuery(comparisonQuery(selection, { ...selection, specId: before.id }), cars)
  assert.deepEqual(parsed.map(item => item.specId), [after.id, before.id])
  assert.equal(comparableFuelEconomy(after, before).difference, -0.6)
  assert.ok(annualFuelComparison({ distanceKm: 12000, yenPerLitre: 170,
    leftEconomy: after.fuelEconomy, rightEconomy: before.fuelEconomy }).leftAnnualYen > 0)
  const space = parkingClearance({ carLength: after.length, carWidth: after.width, carHeight: after.height,
    spaceLength: 4600, spaceWidth: 1900, limitHeight: 1800 })
  assert.deepEqual([space.lengthLeft, space.widthLeft, space.heightLeft, space.exceedsAnyLimit], [340, 205, 105, false])
})

test('2024 hybrid Yaris four-wheel-drive grade enters filters without implying mixed-cycle economy', () => {
  const spec = phase5CatalogSpecs['yaris:3'].find(row => row.id === 'catalog-202401-10151971')
  assert.deepEqual([spec.code, spec.drive, spec.seats, spec.fuelEconomy, spec.powertrain],
    ['6AA-MXPH17', '4WD', 5, { cycle: 'WLTC', kmPerL: 30.2 }, '1.5L ハイブリッド'])
  const rows = filterVerifiedVehicles(verifiedVehicleRows(cars), { maker: 'トヨタ', seats: 5,
    drive: '4WD', powertrain: 'ハイブリッド', lengthMax: 4000, yearMin: 2024, yearMax: 2024 })
  assert.ok(rows.some(row => row.spec === spec))
  assert.ok(rows.every(row => row.spec.seats === 5 && row.spec.drive === '4WD' && row.spec.length <= 4000))
  const olderJc08 = availableComparisonSpecs('voxy', 2).find(row => row.id === 'catalog-201901-10119381')
  assert.equal(comparableFuelEconomy(spec, olderJc08), null)
  assert.equal(findModelDestinations(cars, 'MXPH17')[0]?.href, '/cars/yaris.html')
  assert.equal(findModelDestinations(cars, 'MXPH18').length, 0)
  assert.equal(findModelDestinations(cars, 'ASU60W')[0]?.href, '/cars/harrier.html')
  assert.equal(findModelDestinations(cars, 'MXGH15')[0]?.href, '/cars/corolla-cross.html')
})
