import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { phase6CatalogSpecs, phase6SourceTables } from '../src/phase6-catalog-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { availableComparisonSpecs, comparableFuelEconomy, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { findModelDestinations } from '../src/model-finder.js'
import { parkingClearance } from '../src/parking-clearance.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('77 table columns span fifteen generations and retain manufacturer conditions', () => {
  const sourceColumns = new Set()
  let count = 0
  for (const [key, entries] of Object.entries(phase6CatalogSpecs)) {
    const [slug, indexText] = key.split(':')
    const generation = cars.find(car => car.slug === slug)?.generations[Number(indexText)]
    assert.ok(generation, key)
    for (const spec of entries) {
      count++
      assert.deepEqual(validateExactSpec(spec, generation, `${key}:${spec.id}`), [])
      assert.ok(availableComparisonSpecs(slug, Number(indexText)).includes(spec))
      const column = `${spec.source}#${spec.sourceColumn}`
      assert.ok(!sourceColumns.has(column), column)
      sourceColumns.add(column)
      assert.ok(spec.grade.includes(spec.sourceColumn.split(' / ')[0]))
    }
  }
  assert.equal(count, 77)
  assert.equal(Object.keys(phase6CatalogSpecs).length, 15)
  assert.equal(verifiedVehicleRows(cars).length, 599)
  assert.equal(new Set(Object.values(phase6SourceTables)).size, 15)
  assert.match(phase6CatalogSpecs['n-box:1'][0].grade, /諸元表時点/)
  assert.match(phase6CatalogSpecs['freed:1'][0].grade, /諸元表時点/)
  assert.doesNotMatch(phase6CatalogSpecs['freed:2'][0].grade, /諸元表時点/)
  for (const key of ['n-box:0', 'freed:0', 'stepwgn:4', 'vezel:0', 'cr-v:4']) {
    assert.ok(phase6CatalogSpecs[key].length >= 5, key)
  }
  assert.equal(phase6CatalogSpecs['hustler:0'].length, 4)
  for (const key of ['n-box:0', 'freed:0', 'stepwgn:4', 'vezel:0', 'cr-v:4']) {
    assert.match(phase6CatalogSpecs[key][0].grade, /諸元表時点/)
  }
})

test('another model, drive, seats or source month cannot borrow a manufacturer table column', () => {
  const spec = phase6CatalogSpecs['freed:2'][0]
  const generation = cars.find(car => car.slug === 'freed').generations[2]
  for (const changed of [
    { source: phase6SourceTables.nbox },
    { sourceColumn: spec.sourceColumn.replace('2WD', '4WD') },
    { sourceColumn: spec.sourceColumn.replace('6名', '7名') },
    { grade: spec.grade.replace('2024年6月', '2023年6月') },
  ]) assert.ok(validateExactSpec({ ...spec, ...changed }, generation, 'freed:2:bad').length)
})

test('old and new Freed, N-BOX and SUV grades flow to search, shortlist and geometric parking', () => {
  const freed = cars.find(car => car.slug === 'freed')
  const oldGrade = phase6CatalogSpecs['freed:1'].find(row => row.id === 'phase6-freed-g-ff-6')
  const current = phase6CatalogSpecs['freed:2'].find(row => row.id === 'phase6-freed-ehev-air-ff-6')
  const shared = parseComparisonQuery(comparisonQuery(
    { car: freed, generation: freed.generations[1], index: 1, specId: oldGrade.id },
    { car: freed, generation: freed.generations[2], index: 2, specId: current.id }), cars)
  assert.deepEqual(shared.map(item => item.specId), [oldGrade.id, current.id])
  assert.equal(findModelDestinations(cars, 'GT5')[0]?.href, '/cars/freed.html')
  assert.equal(findModelDestinations(cars, 'RP7')[0]?.href, '/cars/stepwgn.html')
  assert.equal(findModelDestinations(cars, 'JF4')[0]?.href, '/cars/n-box.html')
  const rows = filterVerifiedVehicles(verifiedVehicleRows(cars),
    { maker: 'ホンダ', powertrain: 'ハイブリッド', seats: 6, lengthMax: 4400 })
  assert.ok(rows.some(row => row.spec === current))
  const space = parkingClearance({ carLength: current.length, carWidth: current.width,
    carHeight: current.height, spaceLength: 4800, spaceWidth: 1900, limitHeight: 1800 })
  assert.deepEqual([space.lengthLeft, space.widthLeft, space.heightLeft], [490, 205, 45])
})

test('a 2011 JC08 Suzuki grade cannot enter a WLTC fuel comparison', () => {
  const old = phase6CatalogSpecs['solio:1'][0]
  const newGrade = availableComparisonSpecs('solio', 3).find(row => row.fuelEconomy?.cycle === 'WLTC')
  assert.equal(old.fuelEconomy.cycle, 'JC08')
  assert.equal(comparableFuelEconomy(old, newGrade), null)
  assert.equal(comparableFuelEconomy(phase6CatalogSpecs['cr-v:5'][0], phase6CatalogSpecs['cr-v:5'][1]).difference, 1.6)
})

test('an older generation and the successor remain distinguishable in fuel, dimensions and powertrain', () => {
  const old = phase6CatalogSpecs['cr-v:4'].find(row => row.id === 'phase6-crv5-ehev-ex-ff-5')
  const current = phase6CatalogSpecs['cr-v:5'].find(row => row.id === 'phase6-crv-ehev-rs-ff')
  assert.equal(old.code, '6AA-RT5')
  assert.equal(current.code, '6AA-RS5')
  assert.equal(current.length - old.length, 95)
  assert.equal(comparableFuelEconomy(old, current).difference, 1.4)
  assert.equal(comparableFuelEconomy(phase6CatalogSpecs['hustler:0'][0], current), null)
})
