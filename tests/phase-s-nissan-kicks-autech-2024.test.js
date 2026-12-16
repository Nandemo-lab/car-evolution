import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSNissanKicksAutech2024Specs } from '../src/phase-s-nissan-kicks-autech-2024-specs.js'

test('2024 P15 AUTECH keeps its longer body and does not inherit base X fuel figures', () => {
  const [ff, awd] = phaseSNissanKicksAutech2024Specs['kicks:0']
  assert.deepEqual([ff.length, awd.length], [4330, 4330])
  assert.deepEqual([ff.weight, awd.weight], [1360, 1480])
  assert.deepEqual([ff.code, awd.code], ['6AA-RP15', '6AA-SNP15'])
  assert.deepEqual([ff.fuelEconomy, awd.fuelEconomy], [undefined, undefined])
  for (const row of [ff, awd]) {
    const registered = availableComparisonSpecs('kicks', 0)
    assert.ok(registered.filter(previous => previous.id === row.id).length <= 1)
    assert.equal(registered.some(previous => previous.id !== row.id && previous.sourceTableColumn === row.sourceTableColumn), false)
    assert.match(row.sourceCondition, /燃費記載がない/)
  }
})
