import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { fuelCostEligibility, mixedPremiumFuel } from '../src/vehicle-running-cost.js'

test('2023 Vellfire Z Premier FF premium gasoline cannot share an HEV fuel price', () => {
  const grades = availableComparisonSpecs('vellfire', 2)
  const turbo = grades.find(row => row.id === 'representative')
  const hybrid = grades.find(row => row.id === '2023-hybrid-z-premier-ff')
  assert.equal(turbo.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/202306/10149476/')
  assert.equal(turbo.code, '5BA-TAHA40W')
  assert.equal(turbo.weight, 2180)
  assert.deepEqual(turbo.fuelEconomy, { cycle: 'WLTC', kmPerL: 10.3 })
  assert.match(turbo.powertrain, /T24A-FTS 2\.393L ターボ・無鉛プレミアムガソリン/)
  assert.equal(hybrid.fuelEconomy.cycle, 'WLTC')
  assert.equal(mixedPremiumFuel([turbo, hybrid]), true)
  assert.match(fuelCostEligibility([turbo, hybrid]), /プレミアムガソリン指定/)
})
