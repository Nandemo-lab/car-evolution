import test from 'node:test'
import assert from 'node:assert/strict'
import eSky from '../src/cars/e-sky.js'
import wagonRSmile from '../src/cars/wagon-r-smile.js'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const rows = verifiedVehicleRows([
  { ...eSky, slug: 'e-sky' }, { ...wagonRSmile, slug: 'wagon-r-smile' },
])

test('空白を含む正式車名と年・型式・駆動で個別確認済み仕様へ到達する', () => {
  const sky = filterVerifiedVehicles(rows, { vehicleQuery: 'e SKY 2026 ZAA-KBAAS', drive: '2WD' })
  assert.equal(sky.length, 1)
  assert.equal(sky[0].spec.code, 'ZAA-KBAAS')
  const ff = filterVerifiedVehicles(rows, { vehicleQuery: 'WAGON R SMILE 2021 5AA-MX91S', drive: 'FF' })
  assert.ok(ff.length >= 1)
  assert.ok(ff.every(row => row.spec.code === '5AA-MX91S' && row.spec.drive === 'FF'))
  const four = filterVerifiedVehicles(rows, { vehicleQuery: 'WAGON R SMILE 2021 5AA-MX91S', drive: '4WD' })
  assert.ok(four.length >= 1)
  assert.ok(four.every(row => row.spec.code === '5AA-MX91S' && row.spec.drive === '4WD'))
})

test('車名を束ねても未登録型式や別の駆動を推測で混ぜない', () => {
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'e SKY 2026 ZAA-FAKE', drive: '2WD' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'free SKY 2026 ZAA-KBAAS', drive: '2WD' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'WAGON R SMILE 2021 5AA-MX91S', drive: 'AWD' }), [])
})
