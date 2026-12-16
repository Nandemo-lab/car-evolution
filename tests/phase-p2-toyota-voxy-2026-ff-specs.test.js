import test from 'node:test'
import assert from 'node:assert/strict'
import voxy from '../src/cars/voxy.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseP2ToyotaVoxy2026FfSpecs } from '../src/phase-p2-toyota-voxy-2026-ff-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 Voxy hybrid FF S-G/S-Z preserve grade, seats and measured WLTC boundary', () => {
  const rows = phaseP2ToyotaVoxy2026FfSpecs['voxy:3']
  const available = availableComparisonSpecs('voxy', 3)
  assert.equal(rows.length, 3)
  assert.deepEqual(rows.map(row => [row.grade.match(/S-[GZ]/)?.[0], row.seats, row.weight, row.fuelEconomy.kmPerL]), [
    ['S-G', 7, 1650, 23.6], ['S-G', 8, 1650, 23.6], ['S-Z', 7, 1680, 23.4],
  ])
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, voxy.generations[3], `voxy:3:${row.id}`), [])
    assert.equal(available.filter(spec => spec.source === row.source).length, 1)
    assert.equal(row.code, '6AA-ZWR90W')
    assert.equal(row.drive, 'FF')
    assert.equal(row.height, 1895)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
  }
  const fourWheel = available.filter(row => row.grade.includes('2026年5月 ハイブリッド') && row.drive === '4WD')
  assert.ok(fourWheel.length >= 2)
  assert.ok(fourWheel.every(row => row.height === 1925 && row.fuelEconomy.cycle === 'WLTC'))
  const priorSz = available.find(row => row.grade.includes('2025年9月 ハイブリッドＳ－Ｚ') && row.drive === 'FF')
  assert.equal(priorSz.fuelEconomy.kmPerL, 23.0)
  assert.equal(rows[2].fuelEconomy.kmPerL, 23.4)
})
