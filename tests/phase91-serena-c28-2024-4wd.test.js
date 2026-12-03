import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import serena from '../src/cars/serena.js'
import { phase13SeatDriveThird } from '../src/data/phase13-seat-drive-third.js'
import { phase91NissanSerenaC2820244wdSpecs } from '../src/phase91-nissan-serena-c28-2024-4wd-specs.js'

test('2024 C28 XV 4WD keeps gasoline eight-seat and e-4ORCE seven-seat columns distinct', () => {
  const all = availableComparisonSpecs('serena', 5)
  const [gasXv, electricXv] = phase91NissanSerenaC2820244wdSpecs['serena:5']
  const gasX = all.find(s => s.id === 'nissan-202410-serena-x-gas-awd-eight')
  const electricX = all.find(s => s.id === 'nissan-202411-serena-e4orce-x-awd-seven')
  for (const row of [gasXv, electricXv]) {
    assert.equal(all.filter(s => s.id === row.id).length, 1)
    assert.deepEqual(validateExactSpec(row, serena.generations[5], `serena:5:${row.id}`), [])
  }
  assert.deepEqual([gasX, gasXv, electricX, electricXv].map(s => [s.seats, s.height, s.weight, s.fuelEconomy.kmPerL]), [
    [8, 1895, 1780, 11.6], [8, 1895, 1790, 11.6], [7, 1885, 1900, 17.0], [7, 1885, 1920, 16.2],
  ])
  assert.deepEqual(comparableFuelEconomy(electricX, electricXv), { cycle: 'WLTC', difference: 0.8 })
  assert.ok(validateExactSpec({ ...electricXv, seats: 8 }, serena.generations[5], 'serena:5:wrong XV').length)
  assert.ok(validateExactSpec({ ...gasXv, weight: 1780 }, serena.generations[5], 'serena:5:wrong gas XV').length)
  assert.deepEqual(phase13SeatDriveThird.find(g => g.slug === 'serena-c28-2024-e4orce-x-vs-xv-weight-fuel')?.left, electricX.id)
})
