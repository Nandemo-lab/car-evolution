import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { exactGradeFromModelQuery, findModelDestinations, findModels } from '../src/model-finder.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(name => name.endsWith('.js'))
  .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))
const aqua = cars.find(car => car.slug === 'aqua')

const comparisonParams = query => {
  const href = findModelDestinations(cars, query, 12).find(result => result.kind === '任意比較')?.href
  return href ? new URL(href, 'https://carvista.jp').searchParams : null
}

test('a catalog single-letter trim selects its exact verified grade after year and chassis code', () => {
  const cases = [
    ['Z', 'representative'],
    ['X', '2021-10139542'],
    ['G', 'catalog-202107-10139541'],
  ]
  for (const [trim, gradeId] of cases) {
    const query = `アクア 2021 6AA-MXPK11 ${trim}`
    assert.deepEqual(findModels(cars, query).map(({ car, generation }) =>
      `${car.slug}:${car.generations.indexOf(generation)}`), ['aqua:1'])
    assert.equal(exactGradeFromModelQuery(aqua, 1, query), gradeId)
    const params = comparisonParams(query)
    assert.equal(params?.get('leftCar'), 'aqua')
    assert.equal(params?.get('leftGeneration'), '1')
    assert.equal(params?.get('leftGrade'), gradeId)
  }
})

test('a short trim never guesses an unknown or non-unique catalog row', () => {
  assert.deepEqual(findModels(cars, 'アクア 2021 6AA-MXPK11 Q'), [])
  assert.equal(comparisonParams('アクア 2021 6AA-MXPK11 Q'), null)
  assert.equal(exactGradeFromModelQuery(aqua, 0, 'アクア 2019 DAA-NHP10 G'), null,
    'the same catalog year and chassis code still contain two G variants')
  assert.equal(exactGradeFromModelQuery(aqua, 1, 'アクア Z'), null,
    'a single-letter trim without both year and chassis code cannot preselect a grade')
})
