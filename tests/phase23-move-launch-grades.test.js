import test from 'node:test'
import assert from 'node:assert/strict'
import move from '../src/cars/move.js'
import { phase23MoveLaunchGrades } from '../src/phase23-move-launch-grades.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const car = { ...move, slug: 'move' }

test('2010 launch variants retain individual body, turning and economy conditions', () => {
  const grades = phase23MoveLaunchGrades['move:3']
  assert.equal(grades.length, 3)
  for (const grade of grades) {
    assert.deepEqual(validateExactSpec(grade, car.generations[3], `move:3:${grade.id}`), [])
    assert.equal(availableComparisonSpecs('move', 3).filter(spec => spec.id === grade.id).length, 1)
  }
  const [limited, customLimited, turbo] = grades
  assert.deepEqual([limited.code, limited.drive, limited.turningRadius, limited.fuelEconomy.kmPerL],
    ['DBA-LA100S', 'FF', 4.4, 27])
  assert.deepEqual([customLimited.code, customLimited.weight, customLimited.fuelEconomy.kmPerL],
    ['DBA-LA110S', 870, 22.5])
  assert.deepEqual([turbo.code, turbo.height, turbo.weight, turbo.turningRadius, turbo.fuelEconomy.kmPerL],
    ['CBA-LA110S', 1620, 890, 4.7, 21])
  assert.ok(turbo.powertrain.includes('ターボ'))
})

test('older-model comparison retains exact selected grade in a shared URL', () => {
  const [x, , turbo] = phase23MoveLaunchGrades['move:3']
  const query = comparisonQuery(
    { car, generation: car.generations[3], index: 3, specId: x.id },
    { car, generation: car.generations[3], index: 3, specId: turbo.id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(row => row.specId), [x.id, turbo.id])
})
