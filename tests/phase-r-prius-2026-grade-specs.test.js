import test from 'node:test'
import assert from 'node:assert/strict'
import prius from '../src/cars/prius.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRPrius2026GradeSpecs } from '../src/phase-r-prius-2026-grade-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('July 2026 Prius G FF and E-Four retain their individual official WLTC figures', () => {
  const rows = phaseRPrius2026GradeSpecs['prius:4']
  assert.equal(rows.length, 2)
  assert.deepEqual(rows.map(({ weight, drive, fuelEconomy }) =>
    [weight, drive, fuelEconomy.kmPerL]), [
      [1400, 'FF', 28.4], [1460, 'E-Four', 26.8],
    ])
  const available = availableComparisonSpecs('prius', 4)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, prius.generations[4], `prius:4:${row.id}`), [])
    assert(available.some(spec => spec.id === row.id))
    assert.match(row.source, /toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-PRIUS\/202607\/1016400[02]\/$/)
    assert.equal(available.filter(spec => spec.source === row.source).length, 1)
  }
  assert(available.some(spec => spec.grade.startsWith('2023年1月 G') && spec.fuelEconomy?.kmPerL === 28.6))
  assert.equal(rows[1].weight - rows[0].weight, 60)
})
