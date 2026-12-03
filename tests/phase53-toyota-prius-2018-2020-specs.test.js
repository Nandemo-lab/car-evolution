import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase53ToyotaPrius20182020Specs } from '../src/phase53-toyota-prius-2018-2020-specs.js'

test('2018 and 2020 Prius official grade records have distinct measured fingerprints', () => {
  const groups = [['prius:3', 'prius', 3, 10, 'PRIUS']]
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive === 'E-Four' ? '4WD' : x.drive].join('/')
  for (const [key, slug, generation, count, model] of groups) {
    const rows = phase53ToyotaPrius20182020Specs[key]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs(slug, generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      const month = row.grade.startsWith('2018年') ? '201812' : '202007'
      assert.match(row.source, new RegExp(`/car-${model}/${month}/\\d+/$`))
      assert.equal(row.fuelEconomy.cycle, month === '201812' ? 'JC08' : 'WLTC')
      assert.match(row.grade, month === '201812' ? /^2018年12月 / : /^2020年7月 /)
    }
  }
  assert.deepEqual(phase53ToyotaPrius20182020Specs['prius:3'].map(x => x.weight),
    [1390, 1460, 1370, 1360, 1440, 1350, 1320, 1360, 1350, 1320])
})
