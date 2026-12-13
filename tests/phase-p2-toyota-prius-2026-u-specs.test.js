import test from 'node:test'
import assert from 'node:assert/strict'
import prius from '../src/cars/prius.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phaseP2ToyotaPrius2026USpecs } from '../src/phase-p2-toyota-prius-2026-u-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 Prius U FF and E-Four retain distinct source records and do not blend with PHEV economy', () => {
  const rows = phaseP2ToyotaPrius2026USpecs['prius:4']
  const available = availableComparisonSpecs('prius', 4)
  const sourceIds = new Set(available.map(row => row.source).filter(url => /car-PRIUS\/202607\//.test(url)))
  assert.equal(sourceIds.size, available.filter(row => /car-PRIUS\/202607\//.test(row.source)).length)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, prius.generations[4], `prius:4:${row.id}`), [])
    assert(available.some(candidate => candidate.id === row.id))
    assert.match(row.grade, /U.*1\.8L.*KINTO専用/)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
  }
  assert.equal(rows[0].code, '6AA-ZVW60')
  assert.equal(rows[1].code, '6AA-ZVW65')
  assert.equal(rows[1].weight - rows[0].weight, 60)
  const phev = available.find(row => row.source?.endsWith('/10163992/'))
  assert(phev?.phevWltcFuelEconomy)
  assert.equal(comparableFuelEconomy(rows[0], phev), null)
})
