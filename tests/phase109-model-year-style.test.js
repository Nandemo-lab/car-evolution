import test from 'node:test'
import assert from 'node:assert/strict'
import serena from '../src/cars/serena.js'
import legacy from '../src/cars/legacy.js'
import nbox from '../src/cars/n-box.js'
import freed from '../src/cars/freed.js'
import sienta from '../src/cars/sienta.js'
import voxy from '../src/cars/voxy.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

const cars = [
  ['serena', serena], ['legacy', legacy], ['n-box', nbox],
  ['freed', freed], ['sienta', sienta], ['voxy', voxy],
].map(([slug, car]) => ({ ...car, slug }))

test('年式表記は掲載世代の年に絞り、境界年を一世代へ断定しない', () => {
  assert.deepEqual(findModels(cars, 'セレナ 2018年式').map(item => item.generation.title), ['C27型'])
  assert.ok(findModels(cars, 'レガシィ 1989年式').some(item => item.generation.code.includes('BC')))
  assert.deepEqual(findModels(cars, 'N-BOX 2017年式').map(item => item.generation.code), ['JF1/JF2', 'JF3/JF4'])
  assert.deepEqual(findModels(cars, 'セレナ 1989年式'), [])
  assert.deepEqual(findModels(cars, '2018年式'), [])
})

test('年式表記の比較導線は車種間の年次を推測せず、未掲載グレードへ寄せない', () => {
  const choices = findModelDestinations(cars, 'フリード シエンタ 2024年式')
  assert.equal(choices.length, 1)
  const url = new URL(choices[0].href, 'https://carvista.jp')
  assert.deepEqual([url.searchParams.get('leftCar'), url.searchParams.get('rightCar')], ['freed', 'sienta'])
  assert.ok(findModels(cars, 'VOXY 2022年式 S-Z').some(item => item.generation.title === '90系'))
  assert.deepEqual(findModels(cars, 'VOXY 2014年式 S-Z'), [])
})
