import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2026 Serena utility variants retain their distinct bed, box, and electric seating columns', () => {
  const rows = availableComparisonSpecs('serena', 5)
    .filter(row => row.id.startsWith('nissan-phase-p-202603-serena-c28-'))
  assert.equal(rows.length, 21)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, 21)

  const byId = suffix => rows.find(row => row.id.endsWith(suffix))
  const bed = byId('bed-0-0')
  const box = byId('box-0-0')
  const electricBed = byId('bed-2-0')
  const e4orceBed = byId('bed-3-0')
  assert.deepEqual([bed.code, bed.seats, bed.weight, bed.length], ['5BA-FC28', 5, 1660, 4825])
  assert.deepEqual([box.code, box.seats, box.weight], ['5BA-FC28', 5, 1720])
  assert.deepEqual([electricBed.code, electricBed.seats, electricBed.weight], ['6AA-GFC28', 4, 1770])
  assert.deepEqual([e4orceBed.code, e4orceBed.drive, e4orceBed.height, e4orceBed.seats], ['6AA-SFNC28', '4WD', 1885, 4])
  assert.equal(rows.some(row => row.id.includes('box-3-')), false)
})
