import test from 'node:test'
import assert from 'node:assert/strict'
import serena from '../src/cars/serena.js'
import nbox from '../src/cars/n-box.js'
import legacy from '../src/cars/legacy.js'
import pajero from '../src/cars/pajero.js'
import yaris from '../src/cars/yaris.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

const cars = [
  ['serena', serena], ['n-box', nbox], ['legacy', legacy], ['pajero', pajero], ['yaris', yaris],
].map(([slug, car]) => ({ ...car, slug }))

test('車名に年式を続けて入力しても、実在世代と型式へ絞る', () => {
  assert.deepEqual(findModels(cars, 'セレナ平成30年式').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'セレナ西暦2018年式 GC27').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'N-BOX平成29年式').map(item => item.generation.title), ['JF1/JF2型', 'JF3/JF4型'])
  assert.deepEqual(findModels(cars, 'レガシィ昭和64年式').map(item => item.generation.title), ['BC / BF系'])
  assert.deepEqual(findModels(cars, 'パジェロ1982年式').map(item => item.generation.title), ['L系'])
  assert.ok(findModelDestinations(cars, 'セレナ平成30年式').some(item => item.href.includes('leftCar=serena&leftGeneration=4')))
})

test('不正元号、発売前、単独年式を誤認しない', () => {
  for (const query of ['セレナ平成32年式', 'セレナ1989年式', '平成30年式']) {
    assert.deepEqual(findModels(cars, query), [], query)
  }
  assert.equal(findModels(cars, 'パジェロ令和8年式').some(item=>item.car.slug==='pajero'),true)
})

test('掲載表示名YARIS / VITZは旧名称を現行世代の別型式へ拡張しない', () => {
  assert.deepEqual(findModels(cars, 'YARIS / VITZ令和3年式').filter(item => item.car.slug === 'yaris')
    .map(item => item.generation.title), ['210系'])
  assert.deepEqual(findModels(cars, 'YARIS / VITZ 2021年式').filter(item => item.car.slug === 'yaris')
    .map(item => item.generation.title), ['210系'])
  assert.deepEqual(findModels(cars, 'YARIS / VITZ令和2年式').filter(item => item.car.slug === 'yaris')
    .map(item => item.generation.title), ['130系', '210系'])
  assert.deepEqual(findModels(cars, 'VITZ令和3年式').filter(item => item.car.slug === 'yaris'), [])
  assert.deepEqual(findModels(cars, 'VITZ 2021年式').filter(item => item.car.slug === 'yaris'), [])
})
