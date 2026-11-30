import test from 'node:test'
import assert from 'node:assert/strict'
import { filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'

const rows = [
  { car: { slug: 'voxy', vehicleName: 'ヴォクシー', maker: 'トヨタ', aliases: ['VOXY'] },
    generation: { title: '80系', code: 'ZRR80W' },
    spec: { grade: '2014年1月 ZS ガソリン', code: 'DBA-ZRR80W', seats: 7 }, year: 2014 },
  { car: { slug: 'voxy', vehicleName: 'ヴォクシー', maker: 'トヨタ', aliases: ['VOXY'] },
    generation: { title: '90系', code: 'MZRA90W' },
    spec: { grade: '2022年1月 S-Z ガソリン', code: '6BA-MZRA90W', seats: 7 }, year: 2022 },
  { car: { slug: 'noah', vehicleName: 'ノア', maker: 'トヨタ', aliases: ['NOAH'] },
    generation: { title: '80系', code: 'ZRR80G' },
    spec: { grade: '2014年1月 X ガソリン', code: 'DBA-ZRR80G', seats: 8 }, year: 2014 },
]

test('verified filter combines name, exact generation, catalog grade and existing dimensions', () => {
  const result = filterVerifiedVehicles(rows, { vehicleQuery: 'ＶＯＸＹ 90系 S-Z', seats: '7' })
  assert.deepEqual(result, [rows[1]])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ZRR80W' }), [rows[0]])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'VOXY 2014', seats: '8' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: '架空車' }), [])
})
