import test from 'node:test'
import assert from 'node:assert/strict'
import crosstrek from '../src/cars/crosstrek.js'
import forester from '../src/cars/forester.js'
import legacy from '../src/cars/legacy.js'
import { exactGradeFromModelQuery, findModels } from '../src/model-finder.js'

const cars = [
  ['crosstrek', crosstrek], ['forester', forester], ['legacy', legacy],
].map(([slug, car]) => ({ ...car, slug }))

test('英字のみの正式型式も個別諸元の確認年より前へ誤拡張しない', () => {
  for (const query of ['CROSSTREK2012年式DAA-GPE', 'FORESTER2009年式DBA-SHJ', 'LEGACY2001年式LA-BEE']) {
    assert.deepEqual(findModels(cars, query), [], query)
  }
  assert.deepEqual(findModels(cars, 'CROSSTREK2013年式DAA-GPE').map(item => item.generation.title), ['SUBARU XV（GP系）'])
  assert.deepEqual(findModels(cars, 'FORESTER2010年式DBA-SHJ').map(item => item.generation.title), ['SH系'])
  assert.deepEqual(findModels(cars, 'LEGACY2002年式LA-BEE').map(item => item.generation.title), ['BE / BH系'])
})

test('英字のみの正式型式が唯一の確認済み行なら型式と年の両方で選ぶ', () => {
  const crosstrekCar = cars.find(car => car.slug === 'crosstrek')
  assert.ok(exactGradeFromModelQuery(crosstrekCar, 0, 'CROSSTREK2013年式DAA-GPE'))
  assert.equal(exactGradeFromModelQuery(crosstrekCar, 0, 'CROSSTREK2012年式DAA-GPE'), null)
})
