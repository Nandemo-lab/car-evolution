import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import serena from '../src/cars/serena.js'
import { phase13SeatDriveThird } from '../src/data/phase13-seat-drive-third.js'

test('2022 launch C28 X and XV columns keep their respective WLTC values', () => {
  const rows = availableComparisonSpecs('serena', 5)
  const byId = id => rows.find(row => row.id === id)
  const gasX = byId('nissan-c28-202211-x-ff')
  const epowerX = byId('nissan-202304-serena-epower-x-ff-eight')
  const gasXv = byId('nissan-202212-serena-xv-gas-ff-eight')
  const epowerXv = byId('nissan-202304-serena-epower-xv-ff-eight')
  for (const spec of [gasX, epowerX, gasXv, epowerXv]) {
    assert.ok(spec)
    assert.deepEqual(validateExactSpec(spec, serena.generations[5], `serena:5:${spec.id}`), [])
  }
  assert.deepEqual([gasX, gasXv, epowerX, epowerXv].map(s => s.fuelEconomy.kmPerL), [13.4, 13.0, 20.6, 19.3])
  assert.deepEqual([gasX, gasXv, epowerX, epowerXv].map(s => s.weight), [1670, 1680, 1790, 1810])
  assert.deepEqual(comparableFuelEconomy(epowerXv, gasXv), { cycle: 'WLTC', difference: 6.3 })
  assert.ok(validateExactSpec({ ...epowerX, fuelEconomy: { cycle: 'WLTC', kmPerL: 19.3 } }, serena.generations[5], 'serena:5:wrong X').length)
  assert.ok(validateExactSpec({ ...epowerXv, weight: 1790 }, serena.generations[5], 'serena:5:wrong XV').length)
  const guide = phase13SeatDriveThird.find(item => item.slug === 'serena-c28-launch-xv-gas-vs-epower-eight')
  assert.deepEqual([guide.left, guide.right], [gasXv.id, epowerXv.id])
})
