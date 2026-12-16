import test from 'node:test'
import assert from 'node:assert/strict'
import aqua from '../src/cars/aqua.js'
import { phaseRAqua2026GrSportSpecs } from '../src/phase-r-aqua-2026-gr-sport-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('July 2026 Aqua has three individually sourced revised Z and GR SPORT rows', () => {
  const rows = phaseRAqua2026GrSportSpecs['aqua:1']
  assert.equal(rows.length, 3)
  assert.deepEqual(rows.map(({ length, weight, drive, fuelEconomy }) =>
    [length, weight, drive, fuelEconomy.kmPerL]), [
      [4100, 1160, 'FF', 30.7], [4080, 1150, 'FF', 33.6], [4080, 1240, '4WD', 30.0],
    ])
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, aqua.generations[1], `aqua:1:${row.id}`), [])
    assert(availableComparisonSpecs('aqua', 1).some(spec => spec.id === row.id))
    assert.match(row.source, /toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-AQUA\/202607\/101640(?:42|43|50)\/$/)
  }
  assert.equal(new Set(rows.map(row => row.source)).size, 3)
  assert.equal(rows.filter(row => row.drive === 'FF')[0].length - rows.filter(row => row.drive === 'FF')[1].length, 20)
  assert.equal(rows[2].weight - rows[1].weight, 90)
  assert(!rows.some(row => row.id === 'catalog-202211-10146625'))
})
