import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { phase9CatalogSpecs } from '../src/phase9-catalog-specs.js'
import { phase9MoreCatalogSpecs } from '../src/phase9-more-catalog-specs.js'
import { phase9ThirdCatalogSpecs } from '../src/phase9-third-catalog-specs.js'
import { phase9FourthCatalogSpecs } from '../src/phase9-fourth-catalog-specs.js'
import { phase9FifthCatalogSpecs } from '../src/phase9-fifth-catalog-specs.js'
import { phase9SixthCatalogSpecs } from '../src/phase9-sixth-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('phase 9 covers distinct previously empty model generations using one official dated grade each', () => {
  const ids = new Set()
  assert.equal(Object.keys(phase9CatalogSpecs).length, 20)
  for (const [key, [spec]] of Object.entries(phase9CatalogSpecs)) {
    const [slug, indexText] = key.split(':')
    const index = Number(indexText)
    const car = cars.find(car => car.slug === slug)
    assert.ok(car?.generations[index], key)
    assert.equal(availableComparisonSpecs(slug, index).filter(row => row.id === spec.id).length, 1)
    assert.ok(!ids.has(spec.id), spec.id)
    ids.add(spec.id)
    assert.match(spec.grade, /(?:19|20)\d{2}年\d{1,2}月/)
    assert.match(spec.source, /^https:\/\/(?:www\.honda\.co\.jp|www\.suzuki\.co\.jp|history\.nissan\.co\.jp)\//)
    assert.ok(spec.length > 3000 && spec.width > 1400 && spec.seats >= 4)
    assert.ok(spec.weight === undefined || spec.weight > 700)
  }
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('new grade selection survives a shared comparison link without substituting a representative', () => {
  const selected = ['cr-v:0', 'spacia:0'].map(key => {
    const [slug, textIndex] = key.split(':')
    const index = Number(textIndex)
    const car = cars.find(item => item.slug === slug)
    return { car, index, generation: car.generations[index], specId: phase9CatalogSpecs[key][0].id }
  })
  const query = comparisonQuery(...selected)
  const restored = parseComparisonQuery(query, cars)
  assert.deepEqual(restored.map(item => item.specId), selected.map(item => item.specId))
})

test('Subaru catalog rows cover eleven previously unverified generations without reusing grade photos', () => {
  assert.equal(Object.keys(phase9MoreCatalogSpecs).length, 11)
  const sources = new Set()
  for (const [key, [row]] of Object.entries(phase9MoreCatalogSpecs)) {
    const [slug, index] = key.split(':')
    const car = cars.find(car => car.slug === slug)
    assert.ok(car?.generations[Number(index)], key)
    assert.equal(availableComparisonSpecs(slug, Number(index)).find(spec => spec.id === row.id), row)
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?/)
    assert.ok(!sources.has(row.source), row.source)
    sources.add(row.source)
    assert.ok(row.length > 4000 && row.seats === 5 && row.weight > 1000)
  }
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('third catalog cycle retains only manufacturer configurations with a stable source', () => {
  assert.deepEqual(Object.keys(phase9ThirdCatalogSpecs).sort(), ['crosstrek:0', 'cx-5:1'])
  for (const [key, [row]] of Object.entries(phase9ThirdCatalogSpecs)) {
    const [slug, index] = key.split(':')
    assert.equal(availableComparisonSpecs(slug, Number(index)).find(spec => spec.id === row.id), row)
    assert.ok(row.length > 4000 && row.width > 1700 && row.wheelbase > 2500)
    assert.match(row.source, /^https:\/\/(?:ucar\.subaru\.jp|www\.mazda\.co\.jp|www\.mitsubishi-motors\.co\.jp)\//)
  }
  assert.equal(phase9ThirdCatalogSpecs['cx-5:1'][0].codeSource, 'https://www.mlit.go.jp/common/001191068.pdf')
  assert.equal(availableComparisonSpecs('delica-d5', 1).some(row => row.id === 'mitsubishi-202411-delica-d5-p-4wd-7'), false)
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('fourth catalog cycle covers three unrepresented generations from fixed manufacturer grade documents', () => {
  assert.deepEqual(Object.keys(phase9FourthCatalogSpecs).sort(), ['delica-mini:0', 'delica-mini:1', 'move:1'])
  for (const [key, [row]] of Object.entries(phase9FourthCatalogSpecs)) {
    const [slug, index] = key.split(':')
    assert.equal(availableComparisonSpecs(slug, Number(index)).find(spec => spec.id === row.id), row)
    assert.match(row.grade, /20\d{2}年\d{1,2}月/)
    assert.ok(row.width >= 1475 && row.weight > 800)
    assert.match(row.source, /^https:\/\/(?:u-catch\.daihatsu\.co\.jp|www\.mitsubishi-motors\.co\.jp)\//)
  }
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('fifth catalog cycle adds one Nissan Kicks specification per missing generation', () => {
  assert.deepEqual(Object.keys(phase9FifthCatalogSpecs).sort(), ['kicks:0', 'kicks:1'])
  for (const [key, [row]] of Object.entries(phase9FifthCatalogSpecs)) {
    const [slug, index] = key.split(':')
    assert.equal(availableComparisonSpecs(slug, Number(index)).find(spec => spec.id === row.id), row)
    assert.match(row.source, /\/ARCHIVES\/PDF\/KICKS\/P1[56]\/20\d{6}\/kicks_specsheet\.pdf#page=2$/)
    assert.ok(row.seats === 5 && row.length > 4200 && row.fuelEconomy.cycle === 'WLTC')
  }
  assert.equal(verifiedVehicleRows(cars).length, 609)
})

test('sixth catalog cycle adds one Nissan Elgrand specification per missing E52 and E53 generation', () => {
  assert.deepEqual(Object.keys(phase9SixthCatalogSpecs).sort(), ['elgrand:2', 'elgrand:3'])
  for (const [key, [row]] of Object.entries(phase9SixthCatalogSpecs)) {
    const [slug, index] = key.split(':')
    assert.equal(availableComparisonSpecs(slug, Number(index)).find(spec => spec.id === row.id), row)
    assert.ok(row.length > 4900 && row.width > 1800 && row.seats === 7)
    assert.match(row.source, /^https:\/\/(?:history\.nissan\.co\.jp|www-asia\.nissan-cdn\.net)\//)
  }
  assert.equal(phase9SixthCatalogSpecs['elgrand:3'][0].fuelEconomy.cycle, 'WLTC')
  assert.equal(verifiedVehicleRows(cars).length, 609)
})
