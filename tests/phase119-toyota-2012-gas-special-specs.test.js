import test from 'node:test'
import assert from 'node:assert/strict'
import { phase119Toyota2012GasSpecialSpecs } from '../src/phase119-toyota-2012-gas-special-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2012 Toyota gasoline special grades stay distinct from their regular base grades', () => {
  const rows = Object.entries(phase119Toyota2012GasSpecialSpecs)
  assert.equal(rows.flatMap(([, items]) => items).length, 7)
  for (const [key, items] of rows) {
    const [slug, generation] = key.split(':')
    const all = availableComparisonSpecs(slug, Number(generation))
    for (const row of items) {
      const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive].join('/')
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-${slug.toUpperCase()}/201209/\\d+/$`))
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.match(row.grade, /^2012年9月 /)
    }
  }
})
