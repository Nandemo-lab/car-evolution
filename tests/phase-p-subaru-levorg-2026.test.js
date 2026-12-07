import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phasePSubaruLevorg2026Specs } from '../src/phase-p-subaru-levorg-2026-specs.js'
import { phasePSubaruForester2026Specs } from '../src/phase-p-subaru-forester-2026-specs.js'
import { phasePSubaruCrosstrekSpecialSpecs } from '../src/phase-p-subaru-crosstrek-special-specs.js'
import { phasePSubaruLevorgBlack2026Specs } from '../src/phase-p-subaru-levorg-black-2026-specs.js'

test('2026 Levorg 1.8L grades exclude option weights and retain the source columns', () => {
  const rows = phasePSubaruLevorg2026Specs['levorg:1']
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.id)).size, 6)
  assert.equal(rows.find(row => row.id.endsWith('gt-h-ex')).weight, 1580)
  assert.equal(rows.find(row => row.id.endsWith('sti-r-black')).weight, 1600)
  assert.ok(rows.every(row => row.code === '3BA-VN5' && row.fuelEconomy.kmPerL === 13.8))
  assert.ok(rows.every(row => availableComparisonSpecs('levorg', 1).some(spec => spec.id === row.id)))
})

test('Forester 2026 hybrid and turbo catalogue entries retain distinct types', () => {
  const rows = phasePSubaruForester2026Specs['forester:5']
  assert.equal(rows.length, 7)
  assert.equal(rows.find(row => row.id.endsWith('premium-shev-ex')).weight, 1750)
  assert.equal(rows.find(row => row.id.endsWith('touring')).weight, 1630)
  assert.equal(rows.find(row => row.id.endsWith('touring')).code, '3BA-SL5')
  assert.ok(rows.every(row => !row.fuelEconomy && row.source.includes('ucar.subaru.jp')))
  assert.ok(rows.every(row => availableComparisonSpecs('forester', 5).some(spec => spec.id === row.id)))
})

test('special Crosstrek columns and January Levorg engines remain exact', () => {
  const cross = phasePSubaruCrosstrekSpecialSpecs['crosstrek:2']
  const levorg = phasePSubaruLevorgBlack2026Specs['levorg:1']
  assert.equal(cross.length, 5)
  assert.equal(levorg.length, 2)
  assert.equal(new Set([...cross, ...levorg].map(row => row.id)).size, 7)
  assert.ok(cross.every(row => !row.fuelEconomy))
  assert.equal(cross.find(row => row.id.endsWith('style-ff')).weight, 1570)
  assert.equal(levorg.find(row => row.id.endsWith('24')).code, '5BA-VNH')
  assert.equal(levorg.find(row => row.id.endsWith('24')).fuelEconomy.cycle, 'JC08')
  assert.ok(cross.every(row => availableComparisonSpecs('crosstrek', 2).some(spec => spec.id === row.id)))
  assert.ok(levorg.every(row => availableComparisonSpecs('levorg', 1).some(spec => spec.id === row.id)))
})

