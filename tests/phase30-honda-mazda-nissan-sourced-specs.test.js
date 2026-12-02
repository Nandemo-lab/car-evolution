import test from 'node:test'
import assert from 'node:assert/strict'
import nbox from '../src/cars/n-box.js'
import cx5 from '../src/cars/cx-5.js'
import roox from '../src/cars/roox.js'
import { phase30HondaMazdaContrastSpecs } from '../src/phase30-honda-mazda-contrast-specs.js'
import { phase30NissanRooxEquipmentSpecs } from '../src/phase30-nissan-roox-equipment-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const added = { ...phase30HondaMazdaContrastSpecs, ...phase30NissanRooxEquipmentSpecs }
const cars = { 'n-box': nbox, 'cx-5': cx5, roox }

test('manufacturer table columns remain unique and match their exact generation', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(added).map(([key, rows]) => [key, rows.length])),
    { 'n-box:2': 4, 'cx-5:2': 3, 'roox:1': 5, 'roox:2': 3 })
  for (const [key, rows] of Object.entries(added)) {
    const [slug, index] = key.split(':')
    const car = { ...cars[slug], slug }
    const all = availableComparisonSpecs(slug, Number(index))
    const sourceColumns = all.map(spec => `${spec.source}#${spec.sourceColumn ?? spec.sourceTableColumn ?? spec.id}`)
    assert.equal(new Set(sourceColumns).size, all.length, `${key}: duplicate manufacturer table column`)
    for (const spec of rows) {
      assert.deepEqual(validateExactSpec(spec, car.generations[index], `${key}:${spec.id}`), [])
      assert.ok(all.some(candidate => candidate.id === spec.id))
    }
  }
})

test('2023 N-BOX slope and Custom columns distinguish drive, weight and WLTC fuel', () => {
  const [slope, customFF, custom4WD, customSlope] = added['n-box:2']
  assert.deepEqual([slope.weight, slope.fuelEconomy.kmPerL, customFF.weight, customFF.fuelEconomy.kmPerL],
    [1020, 19.1, 920, 21.5])
  assert.deepEqual([custom4WD.height, custom4WD.weight, customSlope.weight, customSlope.turningRadius],
    [1815, 980, 1030, undefined])
  assert.deepEqual(comparableFuelEconomy(customFF, custom4WD), { cycle: 'WLTC', difference: 2.1 })
})

test('CX-5 2012 fuel types and Nissan equipment weights retain their original columns', () => {
  const [gas, dieselFF, diesel4WD] = added['cx-5:2']
  assert.deepEqual([gas.weight, gas.fuelEconomy.kmPerL, dieselFF.weight, dieselFF.fuelEconomy.kmPerL,
    diesel4WD.weight, diesel4WD.fuelEconomy.kmPerL], [1460, 16, 1530, 18.6, 1620, 18])
  const modern = added['roox:1']
  assert.deepEqual(modern.map(spec => spec.weight), [970, 990, 1020, 1030, 1040])
  assert.deepEqual(modern.map(spec => spec.fuelEconomy.kmPerL), [21, 19.3, 18.8, 18.8, 17.4])
  const old = added['roox:2']
  assert.deepEqual(old.map(spec => spec.fuelEconomy.kmPerL), [22.2, 18.6, 17.2])
  assert.equal(comparableFuelEconomy(modern[0], old[0]), null)
  const car = { ...roox, slug: 'roox' }
  const query = comparisonQuery(
    { car, generation: car.generations[1], index: 1, specId: modern[0].id },
    { car, generation: car.generations[2], index: 2, specId: old[0].id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(selection => selection.specId), [modern[0].id, old[0].id])
})
