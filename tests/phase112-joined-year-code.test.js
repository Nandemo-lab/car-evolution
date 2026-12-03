import test from 'node:test'
import assert from 'node:assert/strict'
import serena from '../src/cars/serena.js'
import nbox from '../src/cars/n-box.js'
import yaris from '../src/cars/yaris.js'
import alphard from '../src/cars/alphard.js'
import crosstrek from '../src/cars/crosstrek.js'
import cx5 from '../src/cars/cx-5.js'
import eSky from '../src/cars/e-sky.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

const cars = [
  ['serena', serena], ['n-box', nbox], ['yaris', yaris], ['alphard', alphard],
  ['crosstrek', crosstrek], ['cx-5', cx5], ['e-sky', eSky],
].map(([slug, car]) => ({ ...car, slug }))

test('全角を含む車名＋年式＋型式の連結入力は該当世代へ到達する', () => {
  for (const query of ['セレナ平成30年式GC27', 'セレナ２０１８年式ＧＣ２７', 'セレナ2018年式GC27']) {
    assert.deepEqual(findModels(cars, query).map(item => item.generation.title), ['C27型'], query)
  }
  assert.deepEqual(findModels(cars, 'セレナ平成30年式ＤＡＡ－ＧＣ２７').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'ALPHARD2005年式DBA-ANH10W').map(item => item.generation.title), ['10系'])
  assert.deepEqual(findModels(cars, 'CROSSTREK2013年式DAA-GPE').map(item => item.generation.title), ['SUBARU XV（GP系）'])
  assert.deepEqual(findModels(cars, 'CX-52017年式DBA-KFEP').map(item => item.generation.title), ['KF系'])
  assert.deepEqual(findModels(cars, 'e SKY2026年式ZAA-KBAAS').map(item => item.generation.title), ['e SKY'])
  assert.deepEqual(findModels(cars, 'N-BOX平成29年式ＪＦ３').map(item => item.generation.title), ['JF3/JF4型'])
  assert.deepEqual(findModels(cars, 'YARIS / VITZ令和3年式MXPA10')
    .filter(item => item.car.slug === 'yaris').map(item => item.generation.title), ['210系'])
  assert.ok(findModelDestinations(cars, 'セレナ平成30年式GC27')
    .some(item => item.href.includes('leftCar=serena&leftGeneration=4')))
})

test('掲載外の型式・年式を連結しても別世代へ誤拡張しない', () => {
  for (const query of ['セレナ平成30年式GC28', 'セレナ平成30年式架空型式', 'セレナ令和5年式GC27',
    'N-BOX平成28年式JF3', 'VITZ令和3年式MXPA10']) {
    assert.deepEqual(findModels(cars, query), [], query)
  }
})
