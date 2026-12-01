import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round3SpecsC } from '../src/phase19-round3-specs-c.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2005 Solio WELL roof and drivetrain differ from existing 1.3E FF', () => {
  const [existing] = availableComparisonSpecs('solio', 0)
  const rows = phase19Round3SpecsC['solio:0']
  assert.equal(existing.code, 'DBA-MA34S')
  assert.equal(existing.drive, 'FF')
  assert.equal(rows[0].height - existing.height, 40)
  assert.equal(rows[0].fuelEconomy.cycle, existing.fuelEconomy.cycle)
  assert.equal(rows[1].code, 'ABA-MA34S')
  assert.equal(rows[1].fuelEconomy.kmPerL, 16.4)
  assert.equal(rows[1].sourceTableColumn, '1.3WELL / 4WD / ABA-MA34S / 5 / FXXY-Y5')
})

test('2025 Nomad 4AT belongs to its launch catalog, not a subsequent weight update', () => {
  const [manual] = availableComparisonSpecs('jimny', 1)
  const [auto] = phase19Round3SpecsC['jimny:1']
  assert.match(auto.source, /jimnysmall\/214\.pdf#page=2$/)
  assert.equal(auto.code, manual.code)
  assert.equal(auto.weight - manual.weight, 10)
  assert.equal(auto.fuelEconomy.kmPerL, 13.6)
  assert.equal(auto.sourceTableColumn.includes('GFCR'), true)
  const [revisedMt, revisedAt] = phase19Round3SpecsC['jimny:1'].slice(1)
  assert.equal(revisedMt.weight, 1200)
  assert.equal(revisedAt.weight, 1210)
  assert.equal(revisedAt.weight - auto.weight, 20)
  assert.equal(revisedAt.fuelEconomy.kmPerL, auto.fuelEconomy.kmPerL)
  assert(revisedMt.sourceTableColumn.includes('GFCU-2'))
  assert(revisedAt.sourceTableColumn.includes('GFCR-2'))
})

test('2025 Sierra JC distinguishes safety-revision mass and MT/AT fuel rates', () => {
  const rows = phase19Round3SpecsC['jimny:0']
  assert.equal(rows.length, 2)
  assert.deepEqual(rows.map(row => row.weight), [1100, 1110])
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [15.4, 14.2])
  assert(rows.every(row => row.sourceTableColumn.startsWith('JC / 4WD / 3BA-JB74W / 4 /')))
  assert(rows.every(row => row.releaseSource.endsWith('/2025/1015/')))
})

test('2022 Tanto drive and engine splits and 2021 Move FF remain separate', () => {
  const [na, turbo4wd] = phase19Round3SpecsC['tanto:3']
  assert.equal(na.height, 1785)
  assert.equal(turbo4wd.height, 1805)
  assert.equal(na.turningRadius, 4.4)
  assert.equal(turbo4wd.turningRadius, 4.7)
  assert.equal(turbo4wd.weight - na.weight, 70)
  const [move, normal, baseTurbo] = phase19Round3SpecsC['move:0']
  assert.equal(move.code, '3BA-LA150S')
  assert.equal(move.drive, 'FF')
  assert.equal(move.fuelEconomy.cycle, 'WLTC')
  assert.equal(normal.code, '5BA-LA150S')
  assert.equal(normal.fuelEconomy.kmPerL, 20.7)
  assert.equal(baseTurbo.weight, 830)
  assert.equal(baseTurbo.turningRadius, 4.4)
  assert.equal(move.turningRadius, 4.7)
})

test('2025 sliding-door Move L 4WD stays distinct from X and RS', () => {
  const [base] = phase19Round3SpecsC['move:1']
  const existing = availableComparisonSpecs('move', 1)
  assert.equal(base.weight, 900)
  assert.equal(base.height, 1670)
  assert.equal(base.fuelEconomy.kmPerL, 20.6)
  assert(base.slidingDoors && base.doorSource)
  assert(existing.some(row => row.code === base.code && row.drive === '4WD' && row.weight !== base.weight))
})
