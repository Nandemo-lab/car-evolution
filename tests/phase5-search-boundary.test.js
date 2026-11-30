import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { findModels, findModelDestinations } from '../src/model-finder.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))
const matches = query => findModels(cars, query).map(({ car, generation }) => `${car.slug}:${car.generations.indexOf(generation)}`)
const carRoutes = query => findModelDestinations(cars, query).filter(result => result.kind === '歴代').map(result => result.href)

test('a model-wide code alias cannot move a Yaris type into a previous generation or year', () => {
  assert.deepEqual(matches('KSP210'), ['yaris:3'])
  assert.deepEqual(matches('KSP210 2005'), [])
  assert.deepEqual(matches('MXPH17 2020'), [])
  assert.deepEqual(matches('MXPH17 2024'), ['yaris:3'])
  assert.deepEqual(matches('6AA-MXPH17'), ['yaris:3'])
  assert.deepEqual(matches('MXPH18'), [])
})

test('later grade and type codes do not manufacture a trim at the generation boundary', () => {
  assert.deepEqual(matches('ヤリス 2020'), ['yaris:2', 'yaris:3'])
  assert.ok(findModelDestinations(cars, 'ヤリス 2020').every(result => !result.href.includes('leftGeneration=')))
  assert.deepEqual(matches('ヤリス 2020 ハイブリッドU'), [])
  assert.deepEqual(matches('ヤリス 2024 ハイブリッドU'), ['yaris:3'])
  assert.deepEqual(matches('MXGH15 2021'), [])
  assert.deepEqual(matches('MXGH15 2025'), ['corolla-cross:0'])
  assert.deepEqual(matches('ASU60W 2013'), [])
  assert.deepEqual(matches('ASU60W 2019'), ['harrier:2'])
})

test('a shared Toyota type keeps all published sibling cars visible instead of assigning one vehicle', () => {
  assert.deepEqual(new Set(matches('ZRR80G')), new Set(['esquire:0', 'noah:2', 'voxy:2']))
  assert.deepEqual(new Set(carRoutes('DBA-ZRR80G')), new Set(['/cars/esquire.html', '/cars/noah.html', '/cars/voxy.html']))
  assert.deepEqual(new Set(matches('GGH35W 2018')), new Set(['alphard:2', 'vellfire:1']))
  assert.deepEqual(matches('GGH35W 2010'), [])
})

test('short B4 is a Legacy name, while image-pending models never enter live search', () => {
  assert.deepEqual(carRoutes('B4'), ['/cars/legacy.html'])
  for (const query of ['GK3', 'E13', 'B43W', 'ZC83S', 'ZYX11']) {
    assert.deepEqual(matches(query), [], query)
    assert.deepEqual(carRoutes(query), [], query)
  }
})

test('purchase and comparison intent return the named published car and relevant guides', () => {
  for (const query of ['ノア 比較', 'ノア 購入', 'ノア 乗り換え']) {
    const results = findModelDestinations(cars, query)
    assert.equal(results[0]?.href, '/cars/noah.html', query)
    assert.ok(results.every(item => item.href.startsWith('/') && !item.href.includes('undefined')), query)
  }
  assert.deepEqual(carRoutes('架空車 購入'), [])
  assert.deepEqual(carRoutes('B43W 購入'), [], 'staged vehicles remain excluded')
})

test('manufacturer, spaced English names and short official generation labels resolve without guessed models', () => {
  for (const [query, route] of [
    ['トヨタ ヴォクシー 90系', '/cars/voxy.html'],
    ['ホンダ N-BOX JF3', '/cars/n-box.html'],
    ['スズキ スペーシア MK94S', '/cars/spacia.html'],
    ['マツダ CX-5 KF 2020', '/cars/cx-5.html'],
    ['n box jf3', '/cars/n-box.html'],
  ]) assert.equal(carRoutes(query)[0], route, query)
  assert.deepEqual(matches('ホンダ N-BOX JF3'), ['n-box:1'])
  assert.deepEqual(matches('マツダ CX-5 KF 2020'), ['cx-5:0'])
  assert.deepEqual(matches('マツダ CX-5 KF 2026'), ['cx-5:0'], 'transition year remains a candidate for KF')
  assert.deepEqual(matches('マツダ CX-5 KF 2010'), [])
  assert.deepEqual(matches('スズキ スペーシア MK94S 2018'), [])
})

test('official short grade names and English HYBRID terms never create an older grade', () => {
  assert.deepEqual(matches('シエンタ G 2022'), ['sienta:2'])
  assert.deepEqual(matches('シエンタ G 2012'), [])
  assert.deepEqual(matches('ヴォクシー HYBRID S-Z 2022'), ['voxy:3'])
  assert.deepEqual(matches('ヴォクシー HYBRID S-Z 2007'), [])
  assert.ok(findModelDestinations(cars, 'ノア ハイブリッドS-G 2022')
    .every(result => !result.href.includes('80-used')), 'an exact new trim must not suggest an old-model purchase guide')
})

test('a guide linked from both car records must actually discuss both named cars', () => {
  const results = findModelDestinations(cars, 'N BOX vs スペーシア')
  assert.ok(results.some(result => result.kind === '任意比較'))
  assert.ok(results.every(result => result.href !== '/n-box-jf3-used-check.html'))
})
