import test from 'node:test'
import assert from 'node:assert/strict'
import move from '../src/cars/move.js'
import { phase21MoveLegacySpecs } from '../src/phase21-move-legacy-specs.js'
import { chronologicalGenerationEntries } from '../src/generation-order.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { saveCandidateList, restoreCandidateList } from '../src/vehicle-selection-journey.js'

const car = { ...move, slug: 'move' }

test('Daihatsu 2006/2010 Move configurations compare without images or renumbering', () => {
  assert.deepEqual(car.generations.map(g => g.era), ['6代目', '7代目・現行', '4代目', '5代目', '初代', '2代目', '3代目'])
  assert.deepEqual(chronologicalGenerationEntries(car.generations).map(({ generation }) => generation.era),
    ['初代', '2代目', '3代目', '4代目', '5代目', '6代目', '7代目・現行'])
  for (const index of [2, 3]) {
    assert.equal(car.generations[index].image, undefined)
    for (const row of phase21MoveLegacySpecs[`move:${index}`]) {
      assert.deepEqual(validateExactSpec(row, car.generations[index], `move:${index}:${row.id}`), [])
      assert.equal(availableComparisonSpecs('move', index).filter(item => item.id === row.id).length, 1)
    }
  }
  assert.deepEqual(phase21MoveLegacySpecs['move:2'].map(row => [row.code, row.weight, row.fuelEconomy.kmPerL]),
    [['DBA-L175S', 810, 23.5], ['DBA-L185S', 870, 19.8]])
  assert.deepEqual(phase21MoveLegacySpecs['move:3'].map(row => [row.code, row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['DBA-LA100S', 'FF', 810, 25.0], ['DBA-LA110S', '4WD', 860, 24.5],
      ['CBA-LA100S', 'FF', 850, 22.0]])
})

test('published 6/7 comparison selection and saved candidate keys remain stable', () => {
  const older = [availableComparisonSpecs('move', 0).find(row => row.id !== 'representative'), availableComparisonSpecs('move', 1)[0]]
  const query = comparisonQuery(
    { car, generation: car.generations[0], index: 0, specId: older[0].id },
    { car, generation: car.generations[1], index: 1, specId: older[1].id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(value => [value.index, value.specId]),
    [[0, older[0].id], [1, older[1].id]])
  const keys = older.map((row, index) => `move:${index}:${row.id}`)
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const rows = verifiedVehicleRows([car])
  assert.equal(saveCandidateList(keys, rows, storage), true)
  assert.deepEqual(restoreCandidateList(rows, storage), keys)
})
