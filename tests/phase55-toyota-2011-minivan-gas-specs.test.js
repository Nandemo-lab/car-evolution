import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase55Toyota2011MinivanGasSpecs } from '../src/phase55-toyota-2011-minivan-gas-specs.js'

test('2011 minivan gasoline rows have distinct grade-bound numerical configurations', () => {
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const [slug, generation, model, count] of [['alphard', 1, 'ALPHARD', 15], ['vellfire', 0, 'VELLFIRE', 5]]) {
    const rows = phase55Toyota2011MinivanGasSpecs[`${slug}:${generation}`]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs(slug, generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-${model}/201111/\\d+/$`))
      assert.match(row.grade, /^2011年11月 /)
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.equal(row.drive, row.code.endsWith('25W') ? '4WD' : 'FF')
    }
  }
})
