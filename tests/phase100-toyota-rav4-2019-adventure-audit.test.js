import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2019 Adventure source-bound radius and WLTC are unique and comparable to G Z package', () => {
  const all = availableComparisonSpecs('rav4', 0)
  const adventure = all.find(row => row.id === '2019-adventure-4wd')
  const gz = all.find(row => row.source?.endsWith('/201904/10120925/'))
  assert.deepEqual([adventure.code, adventure.length, adventure.width, adventure.height, adventure.turningRadius, adventure.weight, adventure.fuelEconomy],
    ['6BA-MXAA54', 4610, 1865, 1690, 5.7, 1630, { cycle: 'WLTC', kmPerL: 15.2 }])
  assert.deepEqual([gz.length, gz.width, gz.height, gz.turningRadius, gz.weight, gz.fuelEconomy],
    [4600, 1855, 1690, 5.7, 1620, { cycle: 'WLTC', kmPerL: 15.2 }])
  assert.equal(all.filter(row => row.source === adventure.source).length, 1)
})

test('existing AWD guide explains same system but a distinct width gate', async () => {
  const html = await readFile(new URL('../rav4-50-2019-three-awd-systems-used-choice.html', import.meta.url), 'utf8')
  for (const phrase of ['AdventureとG Z packageを車庫で分ける', '1860mm', '1865mm', '1855mm', '15.2km/L', '210,600円']) assert.ok(html.includes(phrase), phrase)
  for (const suffix of ['10120921/', '10120925/']) assert.ok(html.includes(`https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/${suffix}`))
})
