import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase48ToyotaVellfireHybridSpecs } from '../src/phase48-toyota-vellfire-hybrid-specs.js'

test('2015 and 2018 Toyota Vellfire hybrid records have distinct measured configurations', () => {
  const rows = phase48ToyotaVellfireHybridSpecs['vellfire:1']
  assert.equal(rows.length, 14)
  const all = availableComparisonSpecs('vellfire', 1)
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive === 'E-Four' ? '4WD' : x.drive].join('/')
  for (const row of rows) {
    const month = row.grade.startsWith('2015年') ? '201501' : '201801'
    assert.deepEqual(all.filter(x => x.source?.includes(`/${month}/`) && fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, new RegExp(`/car-VELLFIRE_HYBRID/${month}/\\d+/$`))
    assert.deepEqual(row.fuelEconomy, { cycle: 'JC08', kmPerL: row.seats === 8 ? 19.4 : 18.4 })
    assert.equal(row.turningRadius, 5.6)
  }
  assert.deepEqual(rows.filter(x => x.grade.startsWith('2015年')).map(x => x.weight),
    [2220, 2180, 2110, 2180, 2140, 2200])
  assert.deepEqual(rows.filter(x => x.grade.startsWith('2018年')).map(x => x.weight),
    [2240, 2190, 2150, 2110, 2090, 2170, 2200, 2140])
})
