import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseRMitsubishiDelicaD52026SeatGradesSpecs } from '../src/phase-r-mitsubishi-delica-d5-2026-seat-grades-specs.js'

test('2026 Delica D:5 fills six distinct manufacturer seat-grade columns', () => {
  const rows = phaseRMitsubishiDelicaD52026SeatGradesSpecs['delica-d5:1']
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.id)).size, 6)
  assert.deepEqual(rows.map(row => [row.seats, row.weight]),
    [[7, 1980], [7, 1980], [8, 1990], [8, 1960], [7, 1980], [8, 1990]])
  assert.ok(rows.every(row => row.width === 1815 && row.fuelEconomy.kmPerL === 12.9 && row.sourceTableColumn.includes('2026年11月版')))
  assert.ok(rows.every(row => row.source.includes('mitsubishi-motors.co.jp') && row.releaseSource.includes('mitsubishi-motors.com')))
})
