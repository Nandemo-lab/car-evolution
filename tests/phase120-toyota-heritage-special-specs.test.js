import test from 'node:test'
import assert from 'node:assert/strict'
import { phase120ToyotaHeritageSpecialSpecs } from '../src/phase120-toyota-heritage-special-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2009 and 2012 special Toyota rows retain distinct verified configurations', () => {
  assert.equal(Object.values(phase120ToyotaHeritageSpecialSpecs).flat().length, 7)
  for (const [key, rows] of Object.entries(phase120ToyotaHeritageSpecialSpecs)) {
    const [slug, generation] = key.split(':')
    const candidates = availableComparisonSpecs(slug, Number(generation))
    for (const row of rows) {
      const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive].join('/')
      assert.deepEqual(candidates.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-${slug.toUpperCase()}/(?:200906|201209)/\\d+/$`))
      assert.equal(row.fuelEconomy.cycle, row.grade.startsWith('2009') ? '10・15' : 'JC08')
    }
  }
})
