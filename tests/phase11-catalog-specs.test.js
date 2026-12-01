import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11CatalogSpecs } from '../src/phase11-catalog-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('reviewed PDF columns remain tied to the actual type, grade, drive and seating', async () => {
  assert.equal(Object.values(phase11CatalogSpecs).flat().length, 20)
  for (const [key, rows] of Object.entries(phase11CatalogSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], `${key}:${row.id}`), [])
      assert.ok(availableComparisonSpecs(slug, +index).some(candidate => candidate.id === row.id))
      if (row.sourceColumn) {
        assert.ok(validateExactSpec({ ...row, drive: row.drive === '4WD' ? 'FF' : '4WD' }, car.generations[+index], key).length)
        assert.ok(validateExactSpec({ ...row, sourceColumn: row.sourceColumn.replace(/ \/ \d+$/, ' / 3') }, car.generations[+index], key).length)
      }
    }
  }
})

test('INSIGHT historical transmissions and grade cycles stay distinct; EV range is not fuel economy', () => {
  const mt = availableComparisonSpecs('insight', 0).find(row => row.id === 'honda-199909-insight-5mt-ff')
  const cvt = phase11CatalogSpecs['insight:0'][0]
  assert.equal(mt.fuelEconomy.kmPerL, 35)
  assert.equal(cvt.fuelEconomy.kmPerL, 32)
  assert.equal(cvt.weight - mt.weight, 30)
  assert.equal(phase11CatalogSpecs['insight:1'][0].fuelEconomy.kmPerL, 24)
  assert.equal(phase11CatalogSpecs['insight:2'][0].fuelEconomy.kmPerL, 25.6)
  assert.equal(phase11CatalogSpecs['e-sky:0'][0].fuelEconomy, undefined)
})

test('N-ONE turbo grades retain the launch transmission and original fuel cycle', () => {
  const first = phase11CatalogSpecs['n-one:0'][0]
  const second = phase11CatalogSpecs['n-one:1'][0]
  assert.equal(first.fuelEconomy.cycle, 'JC08')
  assert.equal(second.fuelEconomy.cycle, 'WLTC')
  assert.match(second.powertrain, /6MT/)
  assert.equal(comparableFuelEconomy(first, second), null)
})

test('CX-5 AWD and STEP WGN gasoline compare against their matching generation', () => {
  const cx5 = phase11CatalogSpecs['cx-5:1'][0]
  const cx5ff = availableComparisonSpecs('cx-5', 1).find(row => row.id === 'mazda-202605-cx5-g-ff-at')
  assert.deepEqual(comparableFuelEconomy(cx5ff, cx5), { cycle: 'WLTC', difference: 1 })
  assert.equal(cx5.weight - cx5ff.weight, 70)
  const air = phase11CatalogSpecs['stepwgn:5'][0]
  const hybrid = availableComparisonSpecs('stepwgn', 5).find(row => row.id === 'honda-202205-ehev-air-ff-seven')
  assert.deepEqual(comparableFuelEconomy(hybrid, air), { cycle: 'WLTC', difference: 6.1 })
  assert.deepEqual([hybrid.code, air.code], ['6AA-RP8', '5BA-RP6'])
})

test('historical JC08 and WLTC fuel values cannot be subtracted as if equivalent', () => {
  const old = phase11CatalogSpecs['delica-d5:0'][0]
  const updated = phase11CatalogSpecs['delica-d5:1'][0]
  assert.equal(comparableFuelEconomy(old, updated), null)
  assert.deepEqual(comparableFuelEconomy(phase11CatalogSpecs['cr-v:4'][0], updated), {
    cycle: 'WLTC', difference: 7.6,
  })
})
