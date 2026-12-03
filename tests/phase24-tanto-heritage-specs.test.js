import test from 'node:test'
import assert from 'node:assert/strict'
import tanto from '../src/cars/tanto.js'
import { phase24TantoHeritageSpecs } from '../src/phase24-tanto-heritage-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const car = { ...tanto, slug: 'tanto' }

test('eleven dated Daihatsu grade pages remain one-to-one with exact comparison records', () => {
  const records = Object.entries(phase24TantoHeritageSpecs).flatMap(([key, rows]) =>
    rows.map(spec => [Number(key.split(':')[1]), spec]))
  assert.equal(records.length, 11)
  assert.equal(new Set(records.map(([, spec]) => spec.source)).size, 11)
  assert.equal(new Set(records.map(([, spec]) => spec.id)).size, 11)
  for (const [index, spec] of records) {
    assert.deepEqual(validateExactSpec(spec, car.generations[index], `tanto:${index}:${spec.id}`), [])
    assert.equal(availableComparisonSpecs('tanto', index).filter(candidate => candidate.id === spec.id).length, 1)
    assert.ok(spec.grade.includes(spec.drive))
  }
})

test('2007 AT/CVT and 2010 naturally aspirated/turbo 4WD keep actual source conditions', () => {
  const rows = phase24TantoHeritageSpecs['tanto:1']
  const [limited, special, x4wd, customX, turbo, updatedG] = rows
  assert.deepEqual([limited.weight, limited.turningRadius, limited.fuelEconomy.kmPerL], [930, 4.2, 20.5])
  assert.deepEqual([special.weight, special.turningRadius], [940, 4.5])
  assert.deepEqual([x4wd.weight, customX.weight, turbo.weight], [970, 980, 1010])
  assert.deepEqual([x4wd.turningRadius, turbo.turningRadius, x4wd.fuelEconomy.kmPerL, turbo.fuelEconomy.kmPerL], [4.5, 4.7, 21, 18.2])
  assert.equal(updatedG.fuelEconomy.cycle, 'JC08')
  assert.equal(updatedG.fuelEconomy.kmPerL, 24.8)
  assert.equal(availableComparisonSpecs('tanto', 1).find(spec => spec.id === 'daihatsu-200712-tanto-x-ff').fuelEconomy.cycle, '10・15')
})

test('2013 and 2014 individual grades retain turbo, drive and JC08 differences in shared selection', () => {
  const [l, g, turbo, revisedL, custom] = phase24TantoHeritageSpecs['tanto:2']
  assert.deepEqual([l.weight, g.weight, turbo.weight, revisedL.weight, custom.weight], [920, 990, 1010, 970, 940])
  assert.deepEqual([g.turningRadius, turbo.turningRadius, g.fuelEconomy.kmPerL, turbo.fuelEconomy.kmPerL], [4.4, 4.7, 25.8, 24.6])
  assert.equal(revisedL.fuelEconomy.kmPerL, 27)
  assert.ok(turbo.powertrain.includes('ターボ'))
  const query = comparisonQuery(
    { car, generation: car.generations[2], index: 2, specId: g.id },
    { car, generation: car.generations[2], index: 2, specId: turbo.id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(row => row.specId), [g.id, turbo.id])
})
