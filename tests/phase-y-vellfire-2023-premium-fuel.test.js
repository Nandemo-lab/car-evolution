import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { fuelCostEligibility, mixedPremiumFuel } from '../src/vehicle-running-cost.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'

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

test('Vellfire buyer example prices premium and regular separately without using the single-price calculator', () => {
  const guide = buyerDecisionGuides.find(item => item.slug === 'vellfire-40-z-premier-turbo-hybrid-five-year-cost')
  assert.match(guide.method, /共通燃料単価フォームはこの組み合わせを試算しません/)
  assert.match(guide.worked, /仮定の入力例として/)
  assert.match(guide.worked, /プレミアム190円\/L、レギュラー170円\/L/)
  const annualTurbo = Math.round(10000 / 10.3 * 190)
  const annualHev = Math.round(10000 / 17.7 * 170)
  assert.deepEqual([annualTurbo, annualHev, annualTurbo - annualHev, (annualTurbo - annualHev) * 5], [184466, 96045, 88421, 442105])
  for (const amount of [annualTurbo, annualHev, annualTurbo - annualHev, (annualTurbo - annualHev) * 5]) {
    assert.ok(guide.worked.includes(String(amount)))
  }
  assert.match(guide.worked, /年額を円単位に四捨五入した差88421円を5倍/)
  assert.doesNotMatch(guide.worked, /165049|69004|345020/)
})
