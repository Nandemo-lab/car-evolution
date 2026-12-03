import test from 'node:test'
import assert from 'node:assert/strict'
import legacy from '../src/cars/legacy.js'
import { filterInputConflict, filterVerifiedVehicles, verifiedVehicleRows, verifiedYearLimits } from '../src/verified-vehicle-filter.js'

test('確認済み最古の1989年仕様を年式上下限から選べる', () => {
  const rows = verifiedVehicleRows([{ ...legacy, slug: 'legacy' }])
  const limits = verifiedYearLimits(rows)
  assert.equal(limits.min, 1989)
  assert.equal(filterInputConflict({ yearMin: '1989', yearMax: '1989' }, limits), null)
  const selected = filterVerifiedVehicles(rows, { yearMin: '1989', yearMax: '1989' })
  assert.ok(selected.length >= 2)
  assert.ok(selected.some(row => row.spec.id === 'subaru-198902-legacy-tz-awd-at'))
  assert.ok(selected.some(row => row.spec.id === 'subaru-198910-legacy-gt-awd-4at'))
  assert.ok(selected.every(row => row.year === 1989))
  assert.deepEqual(filterVerifiedVehicles(rows, { yearMin: '1988', yearMax: '1988' }), [])
  assert.match(filterInputConflict({ yearMin: '1988' }, limits), /1989〜2035/)
})

test('確認済み行がない場合も1989年の既存入力範囲を保つ', () => {
  assert.deepEqual(verifiedYearLimits([]), { min: 1989, max: 2035 })
})
