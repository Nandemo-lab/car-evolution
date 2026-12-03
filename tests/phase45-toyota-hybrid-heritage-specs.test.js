import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase45ToyotaHybridHeritageSpecs as added } from '../src/phase45-toyota-hybrid-heritage-specs.js'

// A new grade counts only if its physical configuration was absent from the
// existing comparison pool, regardless of a different title or JC08 cycle.
test('Toyota hybrid heritage has 12 distinct measured configurations', () => {
  const rows = Object.values(added).flat()
  assert.equal(rows.length, 12)
  const fingerprint = row => [row.code, row.length, row.width, row.height,
    row.wheelbase, row.weight, row.seats, row.drive].join('/')
  for (const [key, newRows] of Object.entries(added)) {
    const [slug, generation] = key.split(':')
    const all = availableComparisonSpecs(slug, Number(generation))
    for (const row of newRows) {
      assert.deepEqual(all.filter(other => fingerprint(other) === fingerprint(row)).map(other => other.id), [row.id])
      assert.match(row.source, /^https:\/\/toyota\.jp\//)
      assert.match(row.grade, /^\d{4}年\d{1,2}月 /)
      assert.ok(row.fuelEconomy?.kmPerL > 0)
    }
  }
})

test('PHV hybrid JC08 values and Alfard grade weights preserve source conditions', () => {
  const phv = added['prius:2'].filter(row => row.id.includes('-phv-'))
  assert.deepEqual(phv.map(row => [row.weight, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL]), [
    [1440, 'JC08', 30.8], [1420, 'JC08', 31.6], [1400, 'JC08', 31.6],
  ])
  assert.deepEqual(added['alphard:2'].map(row => [row.length, row.height, row.weight]), [
    [4915, 1950, 2220], [4915, 1895, 2180], [4915, 1895, 2110],
    [4935, 1895, 2180], [4935, 1895, 2200],
  ])
})
