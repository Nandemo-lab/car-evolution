import test from 'node:test'
import assert from 'node:assert/strict'
import pajero from '../src/cars/pajero.js'
import move from '../src/cars/move.js'
import { phase25Pajero1999Specs } from '../src/phase25-pajero-1999-specs.js'
import { phase25Move2006Specs } from '../src/phase25-move-2006-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('1999 Mitsubishi report unlocks the third Pajero generation without guessed body measurements', () => {
  const car = { ...pajero, slug: 'pajero' }
  const [short, long] = phase25Pajero1999Specs['pajero:2']
  assert.equal(availableComparisonSpecs('pajero', 2).length, 2)
  for (const spec of [short, long]) {
    assert.deepEqual(validateExactSpec(spec, car.generations[2], `pajero:2:${spec.id}`), [])
    for (const key of ['length', 'width', 'height', 'wheelbase', 'turningRadius'])
      assert.equal(spec[key], undefined)
  }
  assert.deepEqual([short.code, short.seats, short.weight, short.fuelEconomy.kmPerL], ['KH-V68W', 5, 1940, 10.8])
  assert.deepEqual([long.code, long.seats, long.weight, long.fuelEconomy.kmPerL], ['GH-V75W', 7, 2020, 8.7])
  assert.ok(short.powertrain.includes('ディーゼル'))
  assert.ok(long.powertrain.includes('GDI'))
  assert.equal(availableComparisonSpecs('pajero', 0).length, 0)
  assert.equal(availableComparisonSpecs('pajero', 1).length, 0)
  assert.equal(availableComparisonSpecs('pajero', 3).length, 1)
})

test('eight 2006 Move official grade pages keep transmission, drive, turbo and parking differences', () => {
  const car = { ...move, slug: 'move' }
  const rows = phase25Move2006Specs['move:2']
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.source)).size, 8)
  for (const spec of rows) {
    assert.deepEqual(validateExactSpec(spec, car.generations[2], `move:2:${spec.id}`), [])
    assert.equal(availableComparisonSpecs('move', 2).filter(candidate => candidate.id === spec.id).length, 1)
  }
  const x = rows[0], cvt = rows[1], turbo4wd = rows.at(-1)
  assert.deepEqual([x.weight, x.turningRadius, x.fuelEconomy.kmPerL], [820, 4.3, 21])
  assert.deepEqual([cvt.weight, cvt.turningRadius, cvt.fuelEconomy.kmPerL], [840, 4.5, 23])
  assert.deepEqual([turbo4wd.code, turbo4wd.height, turbo4wd.weight, turbo4wd.turningRadius, turbo4wd.fuelEconomy.kmPerL],
    ['CBA-L185S', 1615, 930, 4.7, 19.8])
  const query = comparisonQuery(
    { car, generation: car.generations[2], index: 2, specId: x.id },
    { car, generation: car.generations[2], index: 2, specId: turbo4wd.id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(selection => selection.specId), [x.id, turbo4wd.id])
})
