import test from 'node:test'
import assert from 'node:assert/strict'
import move from '../src/cars/move.js'
import { phase26MoveHeritageSpecs } from '../src/phase26-move-heritage-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const car = { ...move, slug: 'move' }

test('Daihatsu launch grade pages unlock the 1995, 1998 and 2002 Move generations', () => {
  assert.deepEqual(car.generations.slice(4).map(generation => generation.startYear), ['1995', '1998', '2002'])
  assert.deepEqual(Object.values(phase26MoveHeritageSpecs).map(rows => rows.length), [7, 7, 7])
  const rows = Object.values(phase26MoveHeritageSpecs).flat()
  assert.equal(new Set(rows.map(row => row.source)).size, 21)
  for (const index of [4, 5, 6]) {
    const specs = phase26MoveHeritageSpecs[`move:${index}`]
    assert.equal(availableComparisonSpecs('move', index).length, 7)
    for (const spec of specs) {
      assert.deepEqual(validateExactSpec(spec, car.generations[index], `move:${index}:${spec.id}`), [])
      assert.equal(spec.sourceColumn, `${spec.grade.split(' ')[0]} / ${spec.grade.split(' ')[1].split('・')[0]} / ${spec.code} / ${spec.drive}`)
      assert.equal(spec.fuelEconomy.cycle, '10・15')
    }
  }
})

test('old and new kei body dimensions, three engines and transmission differences survive comparison URL round-trip', () => {
  const first = phase26MoveHeritageSpecs['move:4']
  const second = phase26MoveHeritageSpecs['move:5']
  const third = phase26MoveHeritageSpecs['move:6']
  assert.deepEqual([first[0].length, first[0].width, second[0].length, second[0].width], [3295, 1395, 3395, 1475])
  assert.deepEqual([first[0].weight, first[1].weight, first[0].fuelEconomy.kmPerL, first[1].fuelEconomy.kmPerL], [690, 710, 21.5, 16.4])
  assert.ok(first[5].powertrain.startsWith('JB-JL'))
  assert.match(first[3].grade, /フルタイム4WD/)
  assert.match(first[4].grade, /パートタイム4WD/)
  assert.ok(second[4].powertrain.startsWith('JB-DET'))
  assert.ok(second[5].powertrain.startsWith('EF-DET'))
  assert.ok(third[5].powertrain.startsWith('JB-DET'))
  assert.ok(third[6].powertrain.startsWith('EF-DET'))
  assert.deepEqual([third[0].wheelbase, third[0].turningRadius, third[2].turningRadius, third[5].turningRadius], [2390, 4.2, 4.4, 4.6])
  const query = comparisonQuery(
    { car, generation: car.generations[4], index: 4, specId: first[0].id },
    { car, generation: car.generations[6], index: 6, specId: third[5].id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(selection => selection.specId), [first[0].id, third[5].id])
  assert.deepEqual(comparableFuelEconomy(first[0], third[5]), { cycle: '10・15', difference: 3.5 })
  assert.equal(comparableFuelEconomy(third[5], availableComparisonSpecs('move', 1)[0]), null)
})
