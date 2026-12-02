import test from 'node:test'
import assert from 'node:assert/strict'
import rav4 from '../src/cars/rav4.js'
import { phase21Rav4LegacySpecs } from '../src/phase21-rav4-legacy-specs.js'
import { chronologicalGenerationEntries } from '../src/generation-order.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { saveCandidateList, restoreCandidateList } from '../src/vehicle-selection-journey.js'

const car = { ...rav4, slug: 'rav4' }

test('1994/2000/2005 domestic RAV4 generations are comparable without renumbering published 50/60', () => {
  assert.deepEqual(car.generations.map(g => g.title), ['50系', '60系', '10系', '20系', '30系'])
  assert.deepEqual(chronologicalGenerationEntries(car.generations).map(({ generation }) => generation.title),
    ['10系', '20系', '30系', '50系', '60系'])
  for (const index of [2, 3, 4]) {
    assert.equal(car.generations[index].image, undefined)
    const exact = phase21Rav4LegacySpecs[`rav4:${index}`]
    assert.equal(exact.length, 2)
    for (const row of exact) {
      assert.deepEqual(validateExactSpec(row, car.generations[index], `rav4:${index}:${row.id}`), [])
      assert.equal(availableComparisonSpecs('rav4', index).filter(item => item.id === row.id).length, 1)
      assert.equal(row.source.startsWith('https://toyota.jp/ucar/catalog/'), true)
    }
  }
  assert.deepEqual(phase21Rav4LegacySpecs['rav4:2'].map(row => [row.code, row.length, row.seats, row.weight]),
    [['E-SXA10G', 3695, 4, 1150], ['E-SXA11G', 4105, 5, 1230]])
  assert.deepEqual(phase21Rav4LegacySpecs['rav4:3'].map(row => [row.code, row.length, row.drive]),
    [['TA-ZCA25W', 3750, 'FF'], ['TA-ACA21W', 4145, '4WD']])
  assert.deepEqual(phase21Rav4LegacySpecs['rav4:4'].map(row => [row.code, row.drive, row.weight]),
    [['DBA-ACA36W', 'FF', 1470], ['DBA-ACA31W', '4WD', 1520]])
})

test('existing 50/60 comparison URLs and shortlist keys keep their exact grade', () => {
  const older = [availableComparisonSpecs('rav4', 0).find(row => row.id !== 'representative'), availableComparisonSpecs('rav4', 1)[0]]
  const query = comparisonQuery(
    { car, generation: car.generations[0], index: 0, specId: older[0].id },
    { car, generation: car.generations[1], index: 1, specId: older[1].id },
  )
  const restored = parseComparisonQuery(query, [car])
  assert.deepEqual(restored.map(value => [value.index, value.specId]), [[0, older[0].id], [1, older[1].id]])
  const rows = verifiedVehicleRows([car])
  const keys = older.map((row, index) => `rav4:${index}:${row.id}`)
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  assert.equal(saveCandidateList(keys, rows, storage), true)
  assert.deepEqual(restoreCandidateList(rows, storage), keys)
})
