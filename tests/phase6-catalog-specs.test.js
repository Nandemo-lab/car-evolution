import test from 'node:test'
import assert from 'node:assert/strict'
import { phase6CatalogSpecs } from '../src/phase6-catalog-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import rav4 from '../src/cars/rav4.js'
import serena from '../src/cars/serena.js'
import freed from '../src/cars/freed.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('RAV4 60 grade-specific measurements are selectable and stay distinct', () => {
  const rows = phase6CatalogSpecs['rav4:1']
  assert.equal(rows.length, 3)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, rav4.generations[1], `rav4:1:${row.id}`), [])
    assert.equal(availableComparisonSpecs('rav4', 1).find(spec => spec.id === row.id), row)
  }
  assert.equal(verifiedVehicleRows([{ ...rav4, slug: 'rav4' }]).filter(row => row.index === 1).length, 3)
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
  assert.deepEqual([old.seats, next.seats, old.powertrain, next.powertrain], [7, 8, 'e-POWER', '2.0L ガソリン'])
})

test('Honda launch sheet distinguishes AIR gasoline and e:HEV columns', () => {
  const rows = phase6CatalogSpecs['freed:2']
  for (const row of rows) assert.deepEqual(validateExactSpec(row, freed.generations[2], 'freed:2'), [])
  assert.notEqual(rows[0].code, rows[1].code)
  assert.equal(availableComparisonSpecs('freed', 2).length, 2)
  assert.ok(validateExactSpec({ ...rows[0], sourceColumn: rows[1].sourceColumn }, freed.generations[2], 'freed:2').length)
})
