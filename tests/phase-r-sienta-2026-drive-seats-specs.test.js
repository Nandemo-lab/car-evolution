import test from 'node:test'
import assert from 'node:assert/strict'
import sienta from '../src/cars/sienta.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRSienta2026DriveSeatsSpecs } from '../src/phase-r-sienta-2026-drive-seats-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('August 2026 Sienta keeps eight individually sourced drive, seat and grade choices', () => {
  const rows = phaseRSienta2026DriveSeatsSpecs['sienta:2']
  assert.deepEqual(rows.map(row => [Number(row.source.match(/\/(\d+)\/$/)[1]), row.seats, row.weight, row.fuelEconomy.kmPerL]), [
    [10164503, 5, 1410, 24.8], [10164507, 7, 1420, 24.9],
    [10164515, 7, 1410, 24.9], [10164519, 5, 1390, 25.2],
    [10164520, 7, 1310, 18.0], [10164521, 5, 1290, 18.2],
    [10164524, 7, 1300, 18.0], [10164525, 5, 1280, 18.2],
  ])
  const all = availableComparisonSpecs('sienta', 2)
  for (const spec of rows) {
    assert.deepEqual(validateExactSpec(spec, sienta.generations[2], `sienta:2:${spec.id}`), [])
    assert.equal(all.filter(row => row.id === spec.id).length, 1)
    assert.equal(all.filter(row => row.source === spec.source).length, 1)
    assert.match(spec.source, /toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-SIENTA\/202608\/101645(?:0[37]|1[59]|2[0145])\/$/)
  }
  assert.equal(rows.filter(row => row.drive === 'E-Four').length, 4)
  assert.equal(rows.filter(row => row.drive === 'FF').length, 4)
  assert.equal(Math.round(10 * (rows.find(row => row.id.endsWith('10164519')).fuelEconomy.kmPerL -
    rows.find(row => row.id.endsWith('10164515')).fuelEconomy.kmPerL)), 3)
})
