import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase50ToyotaAlphard2018HybridSpecs } from '../src/phase50-toyota-alphard-2018-hybrid-specs.js'

test('Toyota 2018 Alphard hybrid grades are unique against all registered configurations', () => {
  const rows = phase50ToyotaAlphard2018HybridSpecs['alphard:2']
  assert.equal(rows.length, 10)
  const all = availableComparisonSpecs('alphard', 2)
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive === 'E-Four' ? '4WD' : x.drive].join('/')
  for (const row of rows) {
    assert.deepEqual(all.filter(x => x.source?.includes('/201801/') && fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /\/car-ALPHARD_HYBRID\/201801\/\d+\/$/)
    assert.match(row.grade, /^2018年1月 /)
    assert.equal(row.code, 'DAA-AYH30W')
    assert.deepEqual(row.fuelEconomy, { cycle: 'JC08', kmPerL: 18.4 })
  }
  assert.equal(all.filter(x => fingerprint(x) === fingerprint({
    code: 'DAA-AYH30W', length: 4945, width: 1850, height: 1950,
    wheelbase: 3000, weight: 2090, seats: 8, drive: '4WD',
  }) && x.source?.includes('/201801/')).length, 1)
})
