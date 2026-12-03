import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase54Toyota2011MinivanHybridSpecs } from '../src/phase54-toyota-2011-minivan-hybrid-specs.js'

test('2011 Toyota minivan hybrids add only distinct sourced configurations', () => {
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive === 'E-Four' ? '4WD' : x.drive].join('/')
  for (const [slug, generation, model, count] of [['alphard', 1, 'ALPHARD', 5], ['vellfire', 0, 'VELLFIRE', 6]]) {
    const rows = phase54Toyota2011MinivanHybridSpecs[`${slug}:${generation}`]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs(slug, generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-${model}_HYBRID/201111/\\d+/$`))
      assert.match(row.grade, /^2011年11月 /)
      assert.equal(row.code, 'DAA-ATH20W')
      assert.equal(row.fuelEconomy.cycle, 'JC08')
    }
  }
})
