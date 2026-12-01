import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { findModelDestinations, findModels } from '../src/model-finder.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(file => file.endsWith('.js'))
  .map(async file => ({ ...((await import(`../src/cars/${file}`)).default), slug: file.slice(0, -3) })))

test('車名・世代・前期後期の意図を併用して、該当ガイドだけへ案内する', () => {
  const voxy = findModelDestinations(cars, 'VOXY 80系 前期')
  assert.equal(voxy[0].href, '/cars/voxy.html')
  assert.ok(voxy.some(item => item.href === '/voxy-80-zenki-kouki.html'))
  assert.ok(voxy.some(item => item.href.includes('leftCar=voxy&leftGeneration=2')))
  assert.ok(voxy.every(item => !item.href.includes('60-vs-70')))
  const noah = findModelDestinations(cars, 'ノア 80系 後期')
  assert.ok(noah.some(item => item.href === '/noah-80-zenki-kouki.html'))
  assert.ok(findModels(cars, 'VOXY 2017 前期').every(item => item.generation.title === '80系'))
  assert.ok(findModelDestinations(cars, 'VOXY 2018').some(item => item.href.includes('leftCar=voxy&leftGeneration=2')))
  assert.ok(findModelDestinations(cars, 'N-BOX 2017年').every(item => !item.href.includes('leftGeneration=')), '世代切替年は1世代に確定しない')
})

test('e SKYの発売済み年式と型式検索は車種へ案内し、未確認仕様の比較入口を作らない', () => {
  for (const query of ['イースカイ 2026', 'KBAAS 2026']) {
    const choices = findModelDestinations(cars, query)
    assert.ok(choices.some(item => item.href === '/cars/e-sky.html'), query)
    assert.ok(choices.every(item => !item.href.includes('leftCar=e-sky&leftGeneration=')), query)
  }
  assert.deepEqual(findModels(cars, 'イースカイ 2025'), [])
})

test('同一車種の2世代を指定すると、番号を固定した共有比較へ進む', () => {
  const choices = findModelDestinations(cars, 'VOXY 80系 90系')
  assert.equal(choices.length, 1)
  const url = new URL(choices[0].href, 'https://carvista.jp')
  assert.equal(url.pathname, '/choose-two-vehicles.html')
  assert.deepEqual([url.searchParams.get('left'), url.searchParams.get('right')], ['voxy:2', 'voxy:3'])
  for (const query of ['VOXY 80系 vs 90系', 'VOXY 80系と90系', 'VOXY 80系vs90系 比較']) {
    assert.equal(findModelDestinations(cars, query)[0]?.href, choices[0].href, query)
  }
  for (const query of ['VOXY 90系 90系', '架空車 80系 90系', 'VOXY 80系 100系']) {
    assert.ok(findModelDestinations(cars, query).every(item => item.kind !== '任意比較'), query)
  }
})

test('「と」でつないだ2車種名も両車名を正確に確認して比較する', () => {
  const result = findModelDestinations(cars, 'フリードとシエンタ').find(item => item.kind === '任意比較')
  assert.ok(result)
  const url = new URL(result.href, 'https://carvista.jp')
  assert.deepEqual([url.searchParams.get('leftCar'), url.searchParams.get('rightCar')], ['freed', 'sienta'])
  assert.equal(findModelDestinations(cars, '架空車とシエンタ').some(item => item.kind === '任意比較'), false)
})

test('2車種と登録年の検索は、切替年から世代を推測せず両車種だけを選ぶ', () => {
  const choices = findModelDestinations(cars, 'フリード シエンタ 2024年')
  assert.equal(choices.length, 1)
  const url = new URL(choices[0].href, 'https://carvista.jp')
  assert.deepEqual([url.searchParams.get('leftCar'), url.searchParams.get('rightCar')], ['freed', 'sienta'])
  assert.equal(url.searchParams.has('left'), false)
  assert.equal(findModelDestinations(cars, '架空車 シエンタ 2024年').some(item => item.kind === '任意比較'), false)
})

test('2車種の異なる世代をそれぞれ明示した検索だけ両側を固定する', () => {
  const result = findModelDestinations(cars, 'ノア 80系 ヴォクシー 90系')
  assert.equal(result.length, 1)
  const url = new URL(result[0].href, 'https://carvista.jp')
  assert.deepEqual([url.searchParams.get('left'), url.searchParams.get('right')], ['noah:2', 'voxy:3'])
  assert.equal(findModelDestinations(cars, 'ノア 80系 vs ヴォクシー 90系')[0]?.href, result[0].href)
  assert.ok(findModelDestinations(cars, 'ノア 100系 ヴォクシー 90系').every(item => !item.href.includes('left=noah%3A')),
    '存在しない100系を比較条件として固定しない')
  assert.equal(findModelDestinations(cars, '架空車 80系 ヴォクシー 90系').some(item => item.kind === '任意比較'), false)
})

test('公式個別諸元にあるグレード名だけを指定世代へ結び付ける', () => {
  assert.ok(findModels(cars, 'VOXY 2022 S-Z').some(item => item.car.slug === 'voxy' && item.generation.title === '90系'))
  assert.ok(findModels(cars, 'VOXY S-Z').every(item => item.generation.title === '90系'))
  assert.deepEqual(findModels(cars, 'VOXY 2014 S-Z'), [])
  assert.deepEqual(findModels(cars, 'S-Z'), [], 'グレード名だけで車種を断定しない')
  assert.deepEqual(findModels(cars, 'VOXY 存在しないグレード'), [])
})

test('意図に合うガイドがないとき、無関係な記事に誘導しない', () => {
  const fuel = findModelDestinations(cars, 'NBOX JF1 燃費')
  assert.equal(fuel[0].href, '/cars/n-box.html')
  assert.ok(fuel.every(item => item.kind !== '比較'), '燃費の裏付けがない記事へ誘導しない')
  assert.ok(findModelDestinations(cars, 'VOXY 90系 グレード').every(item => !item.href.includes('60-vs-70')))
  assert.deepEqual(findModelDestinations(cars, '2018年 前期'), [])
  assert.ok(findModelDestinations(cars, 'ノア ヴォクシー 70系').every(item => !item.href.includes('90-used') && !item.href.includes('compare-voxy-noah.html')))
  assert.equal(findModelDestinations(cars, 'ノア ヴォクシー 90系')[0]?.href, '/compare-voxy-noah.html')
  assert.equal(findModelDestinations(cars, 'ノア ヴォクシー 80系 90系')[0]?.kind, '任意比較')
})
