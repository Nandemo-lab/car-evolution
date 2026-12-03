import test from 'node:test'
import assert from 'node:assert/strict'
import tanto from '../src/cars/tanto.js'
import move from '../src/cars/move.js'
import rav4 from '../src/cars/rav4.js'
import { phase29DaihatsuContrastSpecs } from '../src/phase29-daihatsu-contrast-specs.js'
import { phase29Rav4GradeContrastSpecs } from '../src/phase29-rav4-grade-contrast-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const cars = { tanto, move, rav4 }
const additions = { ...phase29DaihatsuContrastSpecs, ...phase29Rav4GradeContrastSpecs }

test('each additional official launch grade is a unique source and validates against its generation', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(additions).map(([key, specs]) => [key, specs.length])),
    { 'tanto:0': 4, 'move:0': 3, 'rav4:3': 4, 'rav4:4': 3 })
  for (const [key, specs] of Object.entries(additions)) {
    const [slug, index] = key.split(':')
    const car = { ...cars[slug], slug }
    const allSpecs = availableComparisonSpecs(slug, Number(index))
    assert.equal(new Set(allSpecs.map(spec => spec.source)).size, allSpecs.length, `${key}: repeated source URL`)
    assert.equal(new Set(allSpecs.map(spec => spec.id)).size, allSpecs.length, `${key}: repeated identifier`)
    for (const spec of specs) {
      assert.deepEqual(validateExactSpec(spec, car.generations[index], `${key}:${spec.id}`), [])
      assert.ok(allSpecs.some(candidate => candidate.id === spec.id))
    }
  }
})

test('RAV4 wide three door, later Sport and X expose their actual grade differences', () => {
  const [at, mt, wide5, xg5] = phase29Rav4GradeContrastSpecs['rav4:3']
  const [sport, x, g] = phase29Rav4GradeContrastSpecs['rav4:4']
  assert.deepEqual([at.seats, at.width, at.weight, at.fuelEconomy.kmPerL], [4, 1785, 1300, 14])
  assert.deepEqual([mt.weight, mt.fuelEconomy.kmPerL], [1270, 15])
  assert.deepEqual([wide5.seats, wide5.width, wide5.height, xg5.width, xg5.height], [5, 1785, 1705, 1735, 1690])
  assert.deepEqual([sport.width, sport.turningRadius, x.width, x.turningRadius], [1855, 5.4, 1815, 5.1])
  assert.deepEqual([sport.drive, x.drive, g.drive, g.weight], ['4WD', '4WD', 'FF', 1460])
  const car = { ...rav4, slug: 'rav4' }
  const query = comparisonQuery(
    { car, generation: car.generations[3], index: 3, specId: at.id },
    { car, generation: car.generations[4], index: 4, specId: sport.id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(selection => selection.specId), [at.id, sport.id])
  assert.deepEqual(comparableFuelEconomy(at, sport), { cycle: '10・15', difference: 1.4 })
})

test('Daihatsu release-month drive, engine and test cycle stay distinct', () => {
  const [x2, x4, rs2, rs4] = phase29DaihatsuContrastSpecs['tanto:0']
  assert.deepEqual([x2.weight, x4.weight, rs2.weight, rs4.weight], [890, 940, 920, 960])
  assert.deepEqual([x2.turningRadius, rs2.turningRadius, x4.fuelEconomy.kmPerL, rs4.fuelEconomy.kmPerL],
    [4.5, 4.7, 16.8, 17.2])
  assert.match(rs4.powertrain, /EF-DET.*ターボ/)
  const [moveX, moveRs, moveRs4] = phase29DaihatsuContrastSpecs['move:0']
  assert.deepEqual([moveX.drive, moveRs.drive, moveRs4.drive], ['4WD', 'FF', '4WD'])
  assert.deepEqual([moveX.fuelEconomy.kmPerL, moveRs.fuelEconomy.kmPerL, moveRs4.fuelEconomy.kmPerL], [27.6, 27.4, 25.6])
  assert.equal(comparableFuelEconomy(rs2, moveRs), null)
})
