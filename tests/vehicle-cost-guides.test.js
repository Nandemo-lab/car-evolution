import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { vehicleCostGuides } from '../src/data/vehicle-cost-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { comparableFuelEconomy } from '../src/compare-selection.js'
import { renderVehicleCostGuide } from '../src/cost-guide-html.js'
import { annualFuelComparison } from '../src/vehicle-running-cost.js'

test('distinct cost questions retain year/grade/drive and their two manufacturer sources', async () => {
  assert.ok(vehicleCostGuides.length >= 7)
  assert.equal(new Set(vehicleCostGuides.map(guide => guide.slug)).size, vehicleCostGuides.length)
  assert.equal(new Set(vehicleCostGuides.map(guide => `${guide.car}:${guide.left}:${guide.right}`)).size, vehicleCostGuides.length)
  for (const guide of vehicleCostGuides) {
    const specs = availableComparisonSpecs(guide.car, guide.generation)
    const a = specs.find(row => row.id === guide.left), b = specs.find(row => row.id === guide.right)
    assert.ok(a && b && a !== b, guide.slug)
    assert.ok(a.source !== b.source && [a, b].every(row => /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\//.test(row.source)), guide.slug)
    assert.ok(comparableFuelEconomy(a, b), guide.slug)
    assert.ok([a, b].every(row => /^\d{4}年/.test(row.grade) && row.code && row.drive && Number.isInteger(row.seats)), guide.slug)
    const car = (await import(`../src/cars/${guide.car}.js`)).default
    const expected = renderVehicleCostGuide(guide, car, a, b)
    const actual = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.equal(actual, expected, `${guide.slug} must be regenerated when source specs or prose change`)
    assert.ok(actual.includes(`leftGrade=${encodeURIComponent(a.id)}`) && actual.includes(`rightGrade=${encodeURIComponent(b.id)}`), guide.slug)
    assert.ok(guide.purchaseTest.includes('仮定') && guide.purchaseTest.length > 100, guide.slug)
    assert.ok(actual.includes('見積書で判断が変わる例') && actual.includes(guide.purchaseTest), guide.slug)
    assert.ok(guide.contractCheck.length >= 120 && actual.includes(guide.contractCheck), guide.slug)
    assert.ok(guide.ownership.length >= 80 && actual.includes(guide.ownership), guide.slug)
    assert.ok(actual.includes('data-ownership-sale-decision') && actual.includes('/trade-in-vs-separate-sale.html'), guide.slug)
    for (const spec of [a, b]) assert.ok(actual.includes(`/used-car-estimate-compare.html?spec=${encodeURIComponent(`${guide.car}:${guide.generation}:${spec.id}`)}`), guide.slug)
  }
})

test('fuel decision examples keep the calculated difference separate from purchase assumptions', () => {
  const expected = {
    'raize-2021-g-hybrid-gas-purchase-cost': '約25694円',
    'noah-90-hybrid-ff-efour-fuel-cost': '約4031円',
    'rav4-50-x-gas-hybrid-fuel-cost': '約42233円',
    'roomy-2016-g-turbo-fuel-cost': '約7100円',
    'prius-60-z-g-fuel-cost': '差はゼロ',
    'corolla-cross-2021-s-hybrid-gas-fuel-cost': '約53171円',
    'yaris-2020-g-10-15-fuel-cost': '約4248円',
  }
  for (const guide of vehicleCostGuides) assert.ok(guide.purchaseTest.includes(expected[guide.slug]), guide.slug)
})

test('guide generation refuses a missing or mixed-cycle grade rather than silently publishing a number', async () => {
  const guide = vehicleCostGuides.find(item => item.slug === 'noah-90-hybrid-ff-efour-fuel-cost')
  const car = (await import('../src/cars/noah.js')).default
  const current = availableComparisonSpecs('noah', 3).find(row => row.id === guide.left)
  const past = availableComparisonSpecs('noah', 2).find(row => row.id === '2014-10090269')
  assert.throws(() => renderVehicleCostGuide(guide, car, current, undefined), /published grades/)
  assert.throws(() => renderVehicleCostGuide(guide, car, current, past), /燃費測定方式が異なるため、燃料費を直接比較できません/)
})

test('official premium-fuel Vellfire cannot enter a shared-price cost guide', async () => {
  const guide = { ...vehicleCostGuides[0], slug: 'vellfire-premium-fuel-regression', car: 'vellfire', generation: 2 }
  const car = (await import('../src/cars/vellfire.js')).default
  const rows = availableComparisonSpecs('vellfire', 2)
  const gas = rows.find(row => row.id === 'representative')
  const hybrid = rows.find(row => row.id === '2023-hybrid-z-premier-ff')
  assert.match(gas.powertrain, /無鉛プレミアム/)
  assert.match(hybrid.powertrain, /ハイブリッド/)
  assert.deepEqual([gas.source, hybrid.source], [
    'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/202306/10149476/',
    'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/10149474/',
  ])
  assert.throws(() => renderVehicleCostGuide(guide, car, gas, hybrid), /プレミアムガソリン指定と他の燃料指定が混在/)
  const existingBuyerGuide = await readFile(new URL('../vellfire-40-z-premier-turbo-hybrid-five-year-cost.html', import.meta.url), 'utf8')
  assert.match(existingBuyerGuide, /プレミアムとレギュラーの単価を別々に/)
  assert.match(existingBuyerGuide, /共通燃料単価フォームはこの組み合わせを試算しません/)
  assert.ok(existingBuyerGuide.includes(gas.source) && existingBuyerGuide.includes(hybrid.source))
})

test('revised existing guides link exact grades and their worked examples match the calculator', async () => {
  const cases = [
    ['yaris-2020-gas-vs-hybrid-choice.html', 'yaris', 3, '2020-10127869', 'representative', 12000, ['95,327', '56,983']],
    ['aqua-2021-ff-vs-efour-choice.html', 'aqua', 1, '2021-10139542', '2021-10139546', 10000, ['49,133', '56,667']],
    ['hybrid-wltc-reading-guide.html', 'rav4', 0, '2019-10120928', '2019-10120932', 15000, ['161,392', '119,159']],
  ]
  for (const [filename, slug, generation, left, right, distanceKm, totals] of cases) {
    const html = await readFile(new URL(`../${filename}`, import.meta.url), 'utf8')
    const specs = availableComparisonSpecs(slug, generation)
    const a = specs.find(row => row.id === left), b = specs.find(row => row.id === right)
    const calculated = annualFuelComparison({ distanceKm, yenPerLitre: 170, leftEconomy: a.fuelEconomy, rightEconomy: b.fuelEconomy })
    assert.deepEqual([calculated.leftAnnualYen.toLocaleString('ja-JP'), calculated.rightAnnualYen.toLocaleString('ja-JP')], totals)
    for (const value of totals) assert.ok(html.includes(value), filename)
    assert.ok(html.includes(`leftGrade=${left}`) && html.includes(`rightGrade=${right}`), filename)
    assert.ok(html.includes(a.source) && html.includes(b.source), filename)
  }
})
