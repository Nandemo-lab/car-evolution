import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2018 Alphard 2.5S seat choice uses distinct official list prices and garage limits', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'alphard-30-25s-seven-eight-seats')
  const rows = availableComparisonSpecs('alphard', 2)
  const seven = rows.find(item => item.id === guide.left)
  const eight = rows.find(item => item.id === guide.right)
  assert.deepEqual([seven.seats, eight.seats], [7, 8])
  assert.deepEqual([seven.weight, eight.weight], [1960, 1940])
  const html = await readFile(new URL('../alphard-30-25s-seven-eight-seats.html', import.meta.url), 'utf8')
  for (const phrase of ['3,735,720円', '3,692,520円', '43,200円', '1900mm制限', '1950mm制限', '車両重量だけで']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
