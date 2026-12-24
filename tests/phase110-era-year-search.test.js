import test from 'node:test'
import assert from 'node:assert/strict'
import serena from '../src/cars/serena.js'
import nbox from '../src/cars/n-box.js'
import legacy from '../src/cars/legacy.js'
import pajero from '../src/cars/pajero.js'
import freed from '../src/cars/freed.js'
import sienta from '../src/cars/sienta.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

const cars = [
  ['serena', serena], ['n-box', nbox], ['legacy', legacy], ['pajero', pajero],
  ['freed', freed], ['sienta', sienta],
].map(([slug, car]) => ({ ...car, slug }))

test('西暦・元号と車名・型式を併記しても実在年の掲載世代に絞る', () => {
  assert.deepEqual(findModels(cars, 'セレナ 西暦2018年式 GC27').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'セレナ 平成30年式 GC27').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'セレナ 令和元年式 GC27').map(item => item.generation.title), ['C27型'])
  assert.deepEqual(findModels(cars, 'レガシィ 昭和64年式').map(item => item.generation.title), ['BC / BF系'])
  assert.deepEqual(findModels(cars, 'レガシィ 平成元年式').map(item => item.generation.title), ['BC / BF系'])
  assert.deepEqual(findModels(cars, 'パジェロ 昭和57年式').map(item => item.generation.title), ['L系'])
  assert.deepEqual(findModels(cars, 'N-BOX 平成29年式').map(item => item.generation.title), ['JF1/JF2型', 'JF3/JF4型'])
})

test('無効な元号年・年式単独・発売前を候補にせず、2車種の世代を推測しない', () => {
  for (const query of ['セレナ 平成32年式', 'セレナ 昭和65年式', 'セレナ 令和0年式', '平成30年式']) {
    assert.deepEqual(findModels(cars, query), [], query)
  }
  assert.equal(findModels(cars, 'パジェロ 令和8年式').some(item=>item.car.slug==='pajero'),true)
  const choices = findModelDestinations(cars, 'フリード シエンタ 令和6年式')
  assert.equal(choices.length, 1)
  const url = new URL(choices[0].href, 'https://carvista.jp')
  assert.deepEqual([url.searchParams.get('leftCar'), url.searchParams.get('rightCar')], ['freed', 'sienta'])
  assert.equal(url.searchParams.has('left'), false)
})
