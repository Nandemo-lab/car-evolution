import test from 'node:test'
import assert from 'node:assert/strict'
import pajero from '../src/cars/pajero.js'
import elgrand from '../src/cars/elgrand.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

test('verified historical Pajero type aliases route to the correct generation without inventing a grade', () => {
  const car = { ...pajero, slug: 'pajero' }
  for (const [code, index, year] of [['V24W', 1, 1991], ['V46W', 1, 1997], ['V73W', 2, 2000], ['V93W', 3, 2006]]) {
    const names = ['パジェロ', 'PAJERO']
    for (const query of [code, ...names.map(name => `${name} ${code}`)]) {
      const models = findModels([car], query)
      assert.deepEqual(models.map(item => item.generation), [car.generations[index]], query)
      const destinations = findModelDestinations([car], query)
      assert.ok(destinations.some(item => item.href === '/cars/pajero.html'), query)
      assert.ok(destinations.every(item => !item.href.includes('leftGrade=')), `${query}: no unverified grade prefill`)
    }
    assert.deepEqual(findModels([car], `PAJERO ${code} 2026`), [], `${code}: do not route to 2026 model`)
    assert.ok(findModels([car], `PAJERO ${code} ${year}`).length > 0)
    assert.ok(availableComparisonSpecs('pajero', index).every(spec => spec.code !== code), `${code}: current exact registry does not cover that grade`)
  }
})

test('an exact one-letter trim with a named Elgrand model finds E53 but never identifies a model alone', () => {
  const car = { ...elgrand, slug: 'elgrand' }
  for (const grade of ['G', 'X']) {
    const query = `ELGRAND ${grade} e-4ORCE`
    assert.deepEqual(findModels([car], query).map(item => item.generation.title), ['E53系'])
    assert.deepEqual(findModels([car], `${query} 2018`), [], 'the 2026 trim must not route to E52')
    assert.deepEqual(findModels([car], `${grade} e-4ORCE`), [], 'trim alone does not prove model identity')
  }
})
