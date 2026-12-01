import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { findModels, findModelDestinations, exactGradeFromModelQuery } from '../src/model-finder.js'
import { availableComparisonSpecs, compareSelection } from '../src/compare-selection.js'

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

test('a spaced hybrid grade query finds the vehicle, then an exact grade survives its comparison link', () => {
  const query = 'ノア 2022 6AA-ZWR90W ハイブリッド S-G 7人乗り'
  assert.deepEqual(matches('ノア 2022 ハイブリッド S-G'), ['noah:3'])
  const link = findModelDestinations(cars, query, 12).find(result => result.kind === '任意比較')?.href
  const params = new URL(link, 'https://carvista.jp').searchParams
  assert.equal(params.get('leftCar'), 'noah')
  assert.equal(params.get('leftGeneration'), '3')
  const gradeId = params.get('leftGrade')
  assert.equal(gradeId, '2022-10141632')
  const grade = availableComparisonSpecs('noah', 3).find(item => item.id === gradeId)
  assert.equal(grade.code, '6AA-ZWR90W')
  assert.equal(grade.seats, 7)
  const noah = cars.find(car => car.slug === 'noah')
  const voxy = cars.find(car => car.slug === 'voxy')
  assert.equal(compareSelection({ car: noah, generation: noah.generations[3], index: 3, specId: gradeId },
    { car: voxy, generation: voxy.generations[3], index: 3 })[0].spec.id, gradeId)
  assert.equal(exactGradeFromModelQuery(noah, 3, 'ノア 2022 6AA-ZWR90W ハイブリッド S-G'), null,
    'without seat count, the two verified grades share the same chassis code')
  assert.equal(exactGradeFromModelQuery(noah, 3, 'ノア 2020 6AA-ZWR90W ハイブリッド S-G 7人乗り'), null)
})
