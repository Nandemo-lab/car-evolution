import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase49Toyota2020MinivanHybridSpecs } from '../src/phase49-toyota-2020-minivan-hybrid-specs.js'

test('Toyota 2020 hybrid grades have unique numerical configurations per model', () => {
  const groups = [['vellfire:1', 'vellfire', 1, 8, 'VELLFIRE'], ['alphard:2', 'alphard', 2, 11, 'ALPHARD']]
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive === 'E-Four' ? '4WD' : x.drive].join('/')
  for (const [key, slug, generation, count, catalogName] of groups) {
    const rows = phase49Toyota2020MinivanHybridSpecs[key]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs(slug, generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, new RegExp(`/car-${catalogName}_HYBRID/202001/\\d+/$`))
      assert.match(row.grade, /^2020年1月 /)
      assert.equal(row.code, '6AA-AYH30W')
      assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: 14.8 })
    }
  }
})
