import test from 'node:test'
import assert from 'node:assert/strict'
import { phase4CatalogSpecs } from '../src/phase4-catalog-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { readdirSync } from 'node:fs'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))

test('new official catalog grades describe 150 distinct measured configurations', () => {
  const sourceUrls = new Set()
  let added = 0
  for (const [key, specs] of Object.entries(phase4CatalogSpecs)) {
    const [slug, generationIndex] = key.split(':')
    const car = cars.find(item => item.slug === slug)
    assert.ok(car?.generations[Number(generationIndex)], key)
    const configurations = new Set()
    for (const spec of specs) {
      added++
      const match = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-[A-Z0-9_]+\/(\d{4})(\d{2})\/\d+\/$/.exec(spec.source)
      assert.ok(match, spec.source)
      assert.ok(spec.grade.startsWith(`${match[1]}年${Number(match[2])}月 `), spec.grade)
      assert.ok(!sourceUrls.has(spec.source), spec.source)
      sourceUrls.add(spec.source)
      const signature = [spec.length, spec.width, spec.height, spec.seats, spec.weight, spec.drive,
        spec.fuelEconomy?.cycle, spec.fuelEconomy?.kmPerL].join('|')
      assert.ok(!configurations.has(signature), `${key} repeats a measured configuration: ${spec.source}`)
      configurations.add(signature)
      assert.ok(availableComparisonSpecs(slug, Number(generationIndex)).some(item => item.id === spec.id))
    }
  }
  assert.equal(added, 150)
  assert.ok(cars.flatMap(car => car.generations.flatMap((_, i) => availableComparisonSpecs(car.slug, i))).length >= 609)
})

test('verified grade conditions retain published dimensions, weight, drive and fuel cycle', () => {
  const examples = [
    ['voxy:2', 'catalog-201901-10119381', 'DAA-ZWR80G', 4695, 1695, 1825, 2850, 7, 'FF', 'JC08'],
    ['sienta:2', 'catalog-202405-10153433', '6AA-MXPL15G', 4260, 1695, 1715, 2750, 7, '4WD', 'WLTC'],
    ['aqua:1', 'catalog-202107-10139541', '6AA-MXPK11', 4050, 1695, 1485, 2600, 5, 'FF', 'WLTC'],
  ]
  for (const [key, id, code, length, width, height, wheelbase, seats, drive, cycle] of examples) {
    const spec = phase4CatalogSpecs[key].find(item => item.id === id)
    assert.ok(spec, key)
    assert.deepEqual([spec.code, spec.length, spec.width, spec.height, spec.wheelbase, spec.seats, spec.drive, spec.fuelEconomy?.cycle],
      [code, length, width, height, wheelbase, seats, drive, cycle])
  }
  const jc08 = phase4CatalogSpecs['voxy:2'][0]
  const wltc = phase4CatalogSpecs['sienta:2'][0]
  assert.equal(comparableFuelEconomy(jc08, wltc), null)
})

test('a newly added grade survives the comparison sharing URL', () => {
  const leftCar = cars.find(car => car.slug === 'voxy')
  const rightCar = cars.find(car => car.slug === 'sienta')
  const left = { car: leftCar, generation: leftCar.generations[2], index: 2,
    specId: phase4CatalogSpecs['voxy:2'][0].id }
  const right = { car: rightCar, generation: rightCar.generations[2], index: 2,
    specId: phase4CatalogSpecs['sienta:2'][0].id }
  const parsed = parseComparisonQuery(comparisonQuery(left, right), cars)
  assert.deepEqual(parsed.map(item => [item.car.slug, item.index, item.specId]), [
    ['voxy', 2, left.specId], ['sienta', 2, right.specId],
  ])
})

test('new conditions flow into the existing verified vehicle filters', () => {
  const rows = verifiedVehicleRows(cars)
  assert.ok(rows.length >= 609)
  const newGrade = phase4CatalogSpecs['sienta:2'].find(spec => spec.id === 'catalog-202405-10153433')
  assert.ok(newGrade)
  const results = filterVerifiedVehicles(rows, { maker: 'トヨタ', seats: 7, drive: '4WD',
    lengthMax: 4300, widthMax: 1700, heightMax: 1720, yearMin: 2024, yearMax: 2024 })
  assert.ok(results.some(row => row.spec.id === newGrade.id))
  assert.ok(results.every(row => row.spec.seats === 7 && row.spec.drive === '4WD' && row.spec.length <= 4300))
})

test('catalog gasoline and displacement data enrich only unambiguous grades', () => {
  const all = Object.values(phase4CatalogSpecs).flat()
  // A verified transmission may follow the fuel type (e.g. 5MT/CVT).
  assert.equal(all.filter(spec => spec.powertrain?.includes('ガソリン')).length, 98)
  assert.equal(all.filter(spec => spec.powertrain?.endsWith('ハイブリッド')).length, 32)
  assert.equal(all.filter(spec => spec.powertrain === undefined).length, 20)
  for (const key of ['aqua:0', 'aqua:1', 'prius:3']) {
    assert.ok(phase4CatalogSpecs[key].every(spec => spec.powertrain === undefined), key)
  }
  const checked = [
    ['voxy:2', 'catalog-201901-10119392', '2.0L ガソリン', '4WD', 'JC08', 15],
    ['sienta:2', 'catalog-202208-10144764', '1.5L ガソリン', 'FF', 'WLTC', 18.4],
    ['alphard:2', 'catalog-201801-10113512', '3.5L ガソリン', 'FF', 'JC08', 10.6],
    ['raize:0', 'catalog-202111-10140653', '1.2L ガソリン', 'FF', 'WLTC', 20.7],
    ['yaris:2', 'catalog-201910-10124363', '1.3L ガソリン', 'FF', 'JC08', 25],
  ]
  for (const [key, id, powertrain, drive, cycle, kmPerL] of checked) {
    const spec = phase4CatalogSpecs[key].find(item => item.id === id)
    assert.ok(spec?.source.includes('/ucar/catalog/'), `${key}:${id}`)
    assert.deepEqual([spec.powertrain, spec.drive, spec.fuelEconomy],
      [powertrain, drive, { cycle, kmPerL }])
  }
})

test('2021 Raize G/Z 5AA-A202A rows remain e-SMART series hybrids', () => {
  // Toyota's dated 2021-11 specification table separates hybrid G/Z
  // (5AA-A202A) from gasoline G/Z (5BA-A201A).
  const datedSpec = 'https://toyota.jp/pages/contents/raize/001_p_001/4.0/pdf/spec/raize_spec_202111.pdf'
  for (const [id, grade, radius, weight] of [
    ['catalog-202111-10140649', 'G', 4.9, 1060],
    ['catalog-202111-10140643', 'Z', 5.0, 1070],
  ]) {
    const row = phase4CatalogSpecs['raize:0'].find(spec => spec.id === id)
    assert.ok(row)
    assert.equal(row.code, '5AA-A202A')
    assert.equal(row.powertrainSource, datedSpec)
    assert.match(row.grade, new RegExp(`2021年11月 ハイブリッド ${grade} FF`))
    assert.equal(row.powertrain, '1.2L シリーズ式ハイブリッド')
    assert.equal(row.turningRadius, radius)
    assert.equal(row.weight, weight)
    assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: 28 })
    assert.match(row.source, new RegExp(`/car-RAIZE/202111/${id.slice(-8)}/$`))
    assert.equal(availableComparisonSpecs('raize', 0).find(spec => spec.id === id), row)
  }
})
