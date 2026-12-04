import test from 'node:test'
import assert from 'node:assert/strict'
import voxy from '../src/cars/voxy.js'
import sienta from '../src/cars/sienta.js'
import { findModels } from '../src/model-finder.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'

const cars = [{ ...voxy, slug: 'voxy' }, { ...sienta, slug: 'sienta' }]
const rows = verifiedVehicleRows(cars)

test('車名・年式・短い正式グレードを連結しても同じ確認済み世代へ到達する', () => {
  for (const [joined, spaced, slug, title] of [
    ['VOXY2022年式S-Z', 'VOXY 2022年式 S-Z', 'voxy', '90系'],
    ['ＶＯＸＹ２０２２年式Ｓ－Ｚ', 'VOXY 2022年式 S-Z', 'voxy', '90系'],
    ['シエンタ2022年式Z', 'シエンタ 2022年式 Z', 'sienta', 'MXPL/MXPC10系'],
  ]) {
    const expected = findModels(cars, spaced).map(item => `${item.car.slug}:${item.generation.title}`)
    assert.deepEqual(findModels(cars, joined).map(item => `${item.car.slug}:${item.generation.title}`), expected, joined)
    assert.deepEqual(expected, [`${slug}:${title}`], spaced)

    const expectedKeys = filterVerifiedVehicles(rows, { vehicleQuery: spaced }).map(row => row.key)
    assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: joined }).map(row => row.key), expectedKeys, joined)
    assert.ok(expectedKeys.length > 0)
  }
})

test('連結検索でも存在しない短いグレードや別年式へ誤拡張しない', () => {
  for (const query of ['VOXY2022年式Q', 'VOXY2014年式S-Z', 'シエンタ2022年式Q']) {
    assert.deepEqual(findModels(cars, query), [], query)
    assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: query }), [], query)
  }
  assert.deepEqual(findModels(cars, 'S-Z'), [], 'グレード単独では車種を断定しない')
})
