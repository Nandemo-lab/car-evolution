import test from 'node:test'
import assert from 'node:assert/strict'
import freed from '../src/cars/freed.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase19Round2SpecsA } from '../src/phase19-round2-specs-a.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 FREED e:HEV AIR six-seat FF/4WD have exact standard WLTC columns', () => {
  const rows = phase19Round2SpecsA['freed:2']
  const air = rows.filter(row => row.grade.startsWith('2026年11月 e:HEV AIR・'))
  assert.deepEqual(air.map(row => [row.drive, row.code, row.height, row.weight, row.fuelEconomy]), [
    ['FF', '6AA-GT5', 1755, 1460, { cycle: 'WLTC', kmPerL: 25.6 }],
    ['4WD', '6AA-GT7', 1780, 1550, { cycle: 'WLTC', kmPerL: 21.3 }],
  ])
  const available = availableComparisonSpecs('freed', 2)
  for (const row of air) {
    assert.deepEqual(validateExactSpec(row, freed.generations[2], `freed:2:${row.id}`), [])
    assert.equal(available.filter(spec => spec.id === row.id).length, 1)
    assert.match(row.sourceCatalog, /202611\/101657(?:89|90)\/$/)
    assert.ok(row.sourceCondition.includes('先頭AIR'))
  }
  assert.ok(rows.filter(row => !air.includes(row)).every(row => row.weight === undefined && row.fuelEconomy === undefined))
})
