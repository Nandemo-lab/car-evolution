import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseRMitsubishiDelicaD5Chamonix2024Specs } from '../src/phase-r-mitsubishi-delica-d5-chamonix-2024-specs.js'

test('2024 Delica D:5 CHAMONIX seat and side-step matrix matches manufacturer', () => {
  const rows = phaseRMitsubishiDelicaD5Chamonix2024Specs['delica-d5:1']
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(row => [row.seats, row.grade.includes('非装着'), row.weight]),
    [[7, false, 1970], [7, true, 1950], [8, false, 1980], [8, true, 1960]])
  assert.equal(new Set(rows.map(row => row.id)).size, 4)
  assert.ok(rows.every(row => row.code === '3DA-CV1W' && row.fuelEconomy.cycle === 'WLTC' && row.source.includes('mitsubishi-motors.co.jp')))
})
