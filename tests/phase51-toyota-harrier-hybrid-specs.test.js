import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase51ToyotaHarrierHybridSpecs } from '../src/phase51-toyota-harrier-hybrid-specs.js'

test('Toyota Harrier hybrid entries exclude existing and same-fingerprint grades', () => {
  const groups = [['harrier:3', 3, 8, '202006', 'WLTC'], ['harrier:2', 2, 2, '201404', 'JC08']]
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const [key, generation, count, month, cycle] of groups) {
    const rows = phase51ToyotaHarrierHybridSpecs[key]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs('harrier', generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-HARRIER_HYBRID/${month}/\\d+/$`))
      assert.equal(row.fuelEconomy.cycle, cycle)
      assert.equal(row.code, month === '202006' ? `6AA-AXUH8${row.drive === 'FF' ? '0' : '5'}` : 'DAA-AVU65W')
    }
  }
  assert.deepEqual(phase51ToyotaHarrierHybridSpecs['harrier:2'].map(x => x.weight), [1770, 1750])
})
