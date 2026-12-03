import test from 'node:test'
import assert from 'node:assert/strict'
import { phase6CatalogSpecs } from '../src/phase6-catalog-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import rav4 from '../src/cars/rav4.js'
import serena from '../src/cars/serena.js'
import freed from '../src/cars/freed.js'
import forester from '../src/cars/forester.js'
import crosstrek from '../src/cars/crosstrek.js'
import levorg from '../src/cars/levorg.js'
import jimny from '../src/cars/jimny.js'
import legacy from '../src/cars/legacy.js'
import delicaMini from '../src/cars/delica-mini.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('RAV4 60 grade-specific measurements are selectable and stay distinct', () => {
  const rows = phase6CatalogSpecs['rav4:1']
  assert.equal(rows.length, 3)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, rav4.generations[1], `rav4:1:${row.id}`), [])
    assert.equal(availableComparisonSpecs('rav4', 1).find(spec => spec.id === row.id), row)
  }
  assert.equal(verifiedVehicleRows([{ ...rav4, slug: 'rav4' }]).filter(row => row.index === 1).length, availableComparisonSpecs('rav4', 1).length)
  assert.equal(rows[1].width - rows[0].width, 25)
  assert.equal(rows[1].length - rows[0].length, 20)
  assert.equal(comparableFuelEconomy(rows[0], rows[1]).difference, -0.4)
  assert.equal(comparableFuelEconomy(rows[0], rows[2]), null)
})

test('Nissan model year and seat count keep the C27 and C28 apart', () => {
  const old = phase6CatalogSpecs['serena:4'][0]
  const next = phase6CatalogSpecs['serena:5'][0]
  assert.deepEqual(validateExactSpec(old, serena.generations[4], 'serena:4'), [])
  assert.deepEqual(validateExactSpec(next, serena.generations[5], 'serena:5'), [])
  assert.equal(availableComparisonSpecs('serena', 4).find(row => row.id === old.id), old)
  assert.equal(availableComparisonSpecs('serena', 5).find(row => row.id === next.id), next)
  assert.deepEqual([old.seats, next.seats, old.powertrain, next.powertrain], [7, 8, 'e-POWER', 'MR20DD 1.997L ガソリン・CVT'])
})

test('Honda launch sheet distinguishes AIR gasoline and e:HEV columns', () => {
  const rows = phase6CatalogSpecs['freed:2']
  for (const row of rows) assert.deepEqual(validateExactSpec(row, freed.generations[2], 'freed:2'), [])
  assert.notEqual(rows[0].code, rows[1].code)
  for (const row of rows) {
    assert.equal(availableComparisonSpecs('freed', 2).filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.ok(validateExactSpec({ ...rows[0], sourceColumn: rows[1].sourceColumn }, freed.generations[2], 'freed:2').length)
})

test('SUBARU SUV and wagon grade records add previously uncovered generations', () => {
  const checked = [
    ['forester', 4, forester], ['forester', 5, forester],
    ['crosstrek', 1, crosstrek], ['crosstrek', 2, crosstrek],
    ['levorg', 0, levorg], ['levorg', 1, levorg],
  ]
  for (const [slug, index, car] of checked) {
    for (const row of phase6CatalogSpecs[`${slug}:${index}`]) {
      assert.deepEqual(validateExactSpec(row, car.generations[index], `${slug}:${index}`), [])
      assert.equal(availableComparisonSpecs(slug, index).find(spec => spec.id === row.id), row)
    }
  }
  const [mild, strong] = phase6CatalogSpecs['crosstrek:2']
  assert.equal(strong.weight - mild.weight, 110)
  assert.equal(comparableFuelEconomy(mild, strong), null, 'the mild-hybrid grade has no verified WLTC value in its selected catalog')
  assert.match(strong.fuelEconomySource, /subaru\.co\.jp\/news\/2024_12_05/)
  assert.equal(phase6CatalogSpecs['forester:5'][0].code, '3BA-SL5')
  assert.equal(phase6CatalogSpecs['levorg:1'][0].code, '4BA-VN5')
  assert.equal(phase6CatalogSpecs['forester:5'][0].length - phase6CatalogSpecs['forester:4'][0].length, 30)
  assert.equal(phase6CatalogSpecs['levorg:1'][0].wheelbase - phase6CatalogSpecs['levorg:0'][0].wheelbase, 20)
  assert.equal(phase6CatalogSpecs['crosstrek:1'][0].code, 'DBA-GT7')
})

test('distinct Jimny bodies, Outback and Delica Mini add exact-size comparisons', () => {
  for (const [slug, index, car] of [
    ['jimny', 0, jimny], ['jimny', 1, jimny],
    ['legacy', 6, legacy], ['delica-mini', 1, delicaMini],
  ]) {
    const row = phase6CatalogSpecs[`${slug}:${index}`][0]
    assert.deepEqual(validateExactSpec(row, car.generations[index], `${slug}:${index}`), [])
    assert.equal(availableComparisonSpecs(slug, index).find(spec => spec.id === row.id), row)
  }
  const sierra = phase6CatalogSpecs['jimny:0'][0]
  const nomade = phase6CatalogSpecs['jimny:1'][0]
  assert.equal(nomade.length - sierra.length, 340)
  assert.equal(nomade.wheelbase - sierra.wheelbase, 340)
  assert.notEqual(sierra.code, nomade.code)
  assert.equal(phase6CatalogSpecs['delica-mini:1'][0].code, '4BA-BA6A')
})
