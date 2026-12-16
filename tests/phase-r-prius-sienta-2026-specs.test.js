import test from 'node:test'
import assert from 'node:assert/strict'
import prius from '../src/cars/prius.js'
import sienta from '../src/cars/sienta.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { fuelCostEligibility } from '../src/vehicle-running-cost.js'
import { phaseRPriusSienta2026Specs } from '../src/phase-r-prius-sienta-2026-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('six individually sourced 2026 Prius and Sienta grades retain their distinct weight and WLTC', () => {
  const expected = {
    'prius:4': [[10163996, 1420, 28.4], [10163998, 1480, 26.8], [10163994, 1560, 25.9], [10163992, 1570, 25.9]],
    'sienta:2': [[10164499, 1430, 24.6], [10164511, 1400, 24.8]],
  }
  for (const [key, grades] of Object.entries(expected)) {
    const [slug, indexText] = key.split(':')
    const index = Number(indexText)
    const rows = phaseRPriusSienta2026Specs[key]
    assert.deepEqual(rows.map(row => [Number(row.source.match(/\/(\d+)\/$/)[1]), row.weight, (row.fuelEconomy ?? row.phevWltcFuelEconomy).kmPerL]), grades)
    const generation = (slug === 'prius' ? prius : sienta).generations[index]
    const all = availableComparisonSpecs(slug, index)
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, generation, `${key}:${row.id}`), [])
      assert.equal(all.filter(spec => spec.id === row.id).length, 1)
      assert.equal(all.filter(spec => spec.source === row.source).length, 1)
    }
  }
  const priusRows = phaseRPriusSienta2026Specs['prius:4']
  assert.deepEqual(priusRows.filter(row => row.code === '6LA-MXWH61').map(row => row.weight), [1560, 1570])
  const [hev, , phevG, phevZ] = priusRows
  for (const [row, sourceId] of [[phevG, 10163994], [phevZ, 10163992]]) {
    assert.equal(row.fuelEconomy, undefined)
    assert.deepEqual(row.phevWltcFuelEconomy, { cycle: 'WLTC', kmPerL: 25.9 })
    assert.equal(row.source, `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/${sourceId}/`)
    assert.equal(comparableFuelEconomy(hev, row), null)
    assert.match(fuelCostEligibility([hev, row]), /プラグイン車/)
  }
  assert.deepEqual(phaseRPriusSienta2026Specs['sienta:2'].map(row => row.seats), [7, 5])
})
