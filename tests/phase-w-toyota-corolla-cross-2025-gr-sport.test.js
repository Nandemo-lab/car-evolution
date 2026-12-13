import test from 'node:test'
import assert from 'node:assert/strict'
import corollaCross from '../src/cars/corolla-cross.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase5CatalogSpecs } from '../src/phase5-catalog-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('existing 2025 GR SPORT launch retains 2025 options distinct from 2026 standard equipment', () => {
  const launch = phase5CatalogSpecs['corolla-cross:0'].find(row => row.id === 'catalog-202508-10158205')
  const available = availableComparisonSpecs('corolla-cross', 0)
  const revision = available.find(row => row.id === 'toyota-phase-r-202607-corolla-cross-10163993')
  assert.ok(launch && revision, 'both release dates remain available')
  assert.deepEqual(validateExactSpec(launch, corollaCross.generations[0], 'corolla-cross:0:2025-gr-sport'), [])
  assert.equal(available.filter(row => row.id === launch.id).length, 1)
  assert.equal(available.filter(row => row.source === launch.source).length, 1)
  assert.equal(available.filter(row => row.grade.includes('2025年8月') && /GRスポーツ|GR SPORT/.test(row.grade) && row.code === launch.code && row.drive === launch.drive).length, 1)
  assert.equal(launch.source.endsWith('/202508/10158205/'), true)
  assert.equal(revision.source.endsWith('/202607/10163993/'), true)
  assert.equal(launch.code, revision.code)
  assert.equal(launch.weight, revision.weight)
  assert.equal(launch.fuelEconomy.kmPerL, revision.fuelEconomy.kmPerL)
  assert.match(launch.sourceCondition, /メーカーオプション/)
  assert.match(revision.sourceCondition, /標準化/)
  assert.equal(launch.equipmentSource.includes('spec_202508.pdf#page=2'), true)
})
