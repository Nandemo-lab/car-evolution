import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))
const rows = verifiedVehicleRows(cars)
const keys = query => filterVerifiedVehicles(rows, { vehicleQuery: query }).map(row => row.key)

test('an era year resolves the same exact verified catalog grade as its western year', () => {
  assert.deepEqual(keys('アクア 令和3年 6AA-MXPK11 Z'), ['aqua:1:representative'])
  assert.deepEqual(keys('アクア 令和3年 MXPK11 X'), ['aqua:1:2021-10139542'])
  assert.deepEqual(keys('アクア 平成23年 NHP10 G'), ['aqua:0:representative'])
  assert.deepEqual(keys('アクア 令和3年 6AA-MXPK11 Z'), keys('アクア 2021年 6AA-MXPK11 Z'))
})

test('an invalid or wrong era year cannot broaden an exact chassis and grade search', () => {
  for (const query of [
    'アクア 平成32年 6AA-MXPK11 Z',
    'アクア 令和0年 6AA-MXPK11 Z',
    'アクア 令和2年 6AA-MXPK11 Z',
  ]) assert.deepEqual(keys(query), [], query)
})
