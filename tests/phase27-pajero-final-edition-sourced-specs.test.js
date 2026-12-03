import test from 'node:test'
import assert from 'node:assert/strict'
import pajero from '../src/cars/pajero.js'
import { phase27PajeroFinalEditionSpecs } from '../src/phase27-pajero-final-edition-specs.js'
import { availableComparisonSpecs, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2019 FINAL EDITION unlocks the fourth Pajero generation without a guessed parking or fuel value', () => {
  const car = { ...pajero, slug: 'pajero' }
  const [finalEdition] = phase27PajeroFinalEditionSpecs['pajero:3']
  assert.equal(availableComparisonSpecs('pajero', 3).length, 1)
  assert.deepEqual(validateExactSpec(finalEdition, car.generations[3], `pajero:3:${finalEdition.id}`), [])
  assert.deepEqual([finalEdition.grade, finalEdition.code, finalEdition.seats, finalEdition.drive],
    ['2019年4月 FINAL EDITION・ロング・4WD・5AT・7人乗り', 'LDA-V98W', 7, '4WD'])
  for (const key of ['length', 'width', 'height', 'wheelbase', 'turningRadius', 'weight', 'fuelEconomy'])
    assert.equal(finalEdition[key], undefined)
  assert.match(finalEdition.source, /^https:\/\/www\.mitsubishi-motors\.com\/jp\/newsroom\/newsrelease\/2019\//)
  assert.match(finalEdition.codeSource, /^https:\/\/ucar\.mitsubishi-motors\.co\.jp\/ucar\/detail\//)
  const query = comparisonQuery(
    { car, generation: car.generations[2], index: 2, specId: availableComparisonSpecs('pajero', 2)[0].id },
    { car, generation: car.generations[3], index: 3, specId: finalEdition.id },
  )
  assert.deepEqual(parseComparisonQuery(query, [car]).map(selection => selection.index), [2, 3])
})
