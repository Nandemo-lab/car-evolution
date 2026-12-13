import test from 'node:test'
import assert from 'node:assert/strict'
import corollaCross from '../src/cars/corolla-cross.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseWToyotaCorollaCross2025GrSportSpecs } from '../src/phase-w-toyota-corolla-cross-2025-gr-sport-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2025 GR SPORT launch and 2026 standard-safety revision stay distinct', () => {
  const [launch] = phaseWToyotaCorollaCross2025GrSportSpecs['corolla-cross:0']
  const available = availableComparisonSpecs('corolla-cross', 0)
  const revision = available.find(row => row.id === 'toyota-phase-r-202607-corolla-cross-10163993')
  assert.ok(revision, '2026 revision remains available')
  assert.deepEqual(validateExactSpec(launch, corollaCross.generations[0], 'corolla-cross:0:2025-gr-sport'), [])
  assert.equal(available.filter(row => row.id === launch.id).length, 1)
  assert.equal(available.filter(row => row.source === launch.source).length, 1)
  assert.equal(available.filter(row => row.grade.includes('2025年8月') && row.grade.includes('GR SPORT') && row.code === launch.code && row.drive === launch.drive).length, 1)
  assert.equal(launch.source.endsWith('/202508/10158205/'), true)
  assert.equal(revision.source.endsWith('/202607/10163993/'), true)
  assert.equal(launch.code, revision.code)
  assert.equal(launch.weight, revision.weight)
  assert.equal(launch.fuelEconomy.kmPerL, revision.fuelEconomy.kmPerL)
  assert.match(launch.sourceCondition, /メーカーオプション/)
  assert.match(revision.sourceCondition, /標準化/)
  assert.equal(launch.height, 1600)
  assert.equal(launch.length, 4460)
})
