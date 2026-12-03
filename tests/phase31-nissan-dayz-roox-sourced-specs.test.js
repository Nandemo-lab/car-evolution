import test from 'node:test'
import assert from 'node:assert/strict'
import roox from '../src/cars/roox.js'
import { phase31NissanDayzRoox2016Specs } from '../src/phase31-nissan-dayz-roox-2016-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const rows = phase31NissanDayzRoox2016Specs['roox:3']
const car = { ...roox, slug: 'roox' }

test('eight distinct archived Dayz Roox 2016 grade columns pass the manufacturer-specific audit', () => {
  assert.equal(rows.length, 8)
  const all = availableComparisonSpecs('roox', 3)
  assert.equal(new Set(all.map(row => row.sourceTableColumn ?? row.sourceColumn ?? row.id)).size, all.length)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, car.generations[3], `roox:3:${row.id}`), [])
    assert.ok(all.some(candidate => candidate.id === row.id))
  }
  const measured = spec => [spec.weight, spec.turningRadius, spec.fuelEconomy?.kmPerL, spec.powertrain, spec.drive].join('|')
  assert.equal(new Set(all.map(measured)).size, all.length)
})

test('2016 grade and drivetrain contrasts survive comparison selection and fuel-cycle matching', () => {
  const [xFF, x4WD, highwayFF, highway4WD, packageFF, package4WD, turboFF, turbo4WD] = rows
  assert.deepEqual([xFF.weight, x4WD.weight, highwayFF.weight, highway4WD.weight], [930, 980, 940, 990])
  assert.deepEqual([packageFF.turningRadius, package4WD.weight, turboFF.weight, turbo4WD.fuelEconomy.kmPerL],
    [4.7, 1000, 960, 20.2])
  assert.deepEqual(comparableFuelEconomy(xFF, x4WD), { cycle: 'JC08', difference: 1.4 })
  const selection = spec => ({ car, generation: car.generations[3], index: 3, specId: spec.id })
  const query = comparisonQuery(selection(xFF), selection(package4WD))
  assert.deepEqual(parseComparisonQuery(query, [car]).map(item => item.specId),
    [xFF.id, package4WD.id])
})
