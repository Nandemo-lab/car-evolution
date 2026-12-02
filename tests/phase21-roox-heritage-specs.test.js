import test from 'node:test'
import assert from 'node:assert/strict'
import roox from '../src/cars/roox.js'
import { phase21RooxHeritageSpecs } from '../src/phase21-roox-heritage-specs.js'
import { chronologicalGenerationEntries } from '../src/generation-order.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { saveCandidateList, restoreCandidateList } from '../src/vehicle-selection-journey.js'

const car = { ...roox, slug: 'roox' }

test('first ROOX and DAYZ ROOX have individual catalog comparisons without invented image', () => {
  assert.deepEqual(car.generations.map(g => g.era), ['3代目', '4代目', '初代', '2代目'])
  assert.deepEqual(chronologicalGenerationEntries(car.generations).map(({ generation }) => generation.era),
    ['初代', '2代目', '3代目', '4代目'])
  for (const index of [2, 3]) {
    assert.equal(car.generations[index].image, undefined)
    for (const row of phase21RooxHeritageSpecs[`roox:${index}`]) {
      assert.deepEqual(validateExactSpec(row, car.generations[index], `roox:${index}:${row.id}`), [])
      assert.equal(availableComparisonSpecs('roox', index).filter(item => item.id === row.id).length, 1)
    }
  }
  assert.deepEqual(phase21RooxHeritageSpecs['roox:2'].map(row => [row.drive, row.height, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 1735, 920, 20.8], ['4WD', 1745, 970, 19.2], ['FF', 1735, 960, 18.8]])
  assert.deepEqual(phase21RooxHeritageSpecs['roox:3'].map(row => [row.drive, row.height, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 1775, 920, 22.0], ['4WD', 1775, 970, 21.8]])
})

test('existing B4 and BB selection links and saved candidate IDs retain their grade', () => {
  const older = [availableComparisonSpecs('roox', 0).find(row => row.id !== 'representative'), availableComparisonSpecs('roox', 1)[0]]
  const query = comparisonQuery(
    { car, generation: car.generations[0], index: 0, specId: older[0].id },
    { car, generation: car.generations[1], index: 1, specId: older[1].id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(value => [value.index, value.specId]),
    [[0, older[0].id], [1, older[1].id]])
  const keys = older.map((row, index) => `roox:${index}:${row.id}`)
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const rows = verifiedVehicleRows([car])
  assert.equal(saveCandidateList(keys, rows, storage), true)
  assert.deepEqual(restoreCandidateList(rows, storage), keys)
})
