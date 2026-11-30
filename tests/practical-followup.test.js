import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { vehicleCostGuides } from '../src/data/vehicle-cost-guides.js'
import { parkingScenarios } from '../src/data/parking-scenarios.js'
import { powertrainUseCases } from '../src/data/powertrain-use-cases.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { annualFuelComparison } from '../src/vehicle-running-cost.js'

test('six fuel decisions use the same grade-fixed formula at three distances', async () => {
  for (const guide of vehicleCostGuides) {
    const rows = availableComparisonSpecs(guide.car, guide.generation)
    const [a, b] = [guide.left, guide.right].map(id => rows.find(row => row.id === id))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(guide.sensitivity && html.includes(guide.sensitivity), guide.slug)
    for (const distanceKm of [5000, 15000, 25000]) {
      const result = annualFuelComparison({ distanceKm, yenPerLitre: 170,
        leftEconomy: a.fuelEconomy, rightEconomy: b.fuelEconomy })
      assert.ok(html.includes(`${distanceKm.toLocaleString('ja-JP')} km`), guide.slug)
      assert.ok(html.includes(`約${result.leftAnnualYen.toLocaleString('ja-JP')}円`), guide.slug)
      assert.ok(html.includes(`約${result.rightAnnualYen.toLocaleString('ja-JP')}円`), guide.slug)
      assert.ok(html.includes(`約${result.differenceYen.toLocaleString('ja-JP')}円`), guide.slug)
    }
    assert.ok(html.includes(a.source) && html.includes(b.source), guide.slug)
  }
})

test('nine parking decisions pass their two cited exact configurations to comparison', async () => {
  assert.equal(parkingScenarios.length, 9)
  for (const guide of parkingScenarios) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    const [a, b] = guide.vehicles.map(key => {
      const [slug, generation] = key.split(':')
      return availableComparisonSpecs(slug, Number(generation)).find(row => row.id === 'representative')
    })
    assert.ok(html.includes(`leftGrade=${a.id}`) && html.includes(`rightGrade=${b.id}`), guide.slug)
    assert.ok(html.includes(a.source) && html.includes(b.source), guide.slug)
    assert.ok(html.includes('実車の年式、仕様、寸法比の証拠には使用できません'), guide.slug)
  }
})

test('eleven powertrain choices contain distinct conditions and preserve older worked examples', async () => {
  assert.equal(Object.keys(powertrainUseCases).length, 11)
  for (const [slug, check] of Object.entries(powertrainUseCases)) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(check.a) && html.includes(check.b) && html.includes(check.decision), slug)
  }
  for (const [slug, amount] of [['yaris-2020-gas-vs-hybrid-choice', '95,327円'],
    ['aqua-2021-ff-vs-efour-choice', '49,133円']]) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(amount) && html.includes('leftGrade='), slug)
  }
})
