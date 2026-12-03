import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2022 Noah hybrid S-G seat choice keeps equal official fuel and body distinct by seating', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'noah-90-hybrid-sg-seven-eight-seats')
  const rows = availableComparisonSpecs('noah', 3)
  const seven = rows.find(item => item.id === guide.left)
  const eight = rows.find(item => item.id === guide.right)
  assert.deepEqual([seven.seats, eight.seats], [7, 8])
  assert.deepEqual([seven.weight, eight.weight], [1630, 1630])
  assert.deepEqual([seven.fuelEconomy, eight.fuelEconomy], [{ cycle: 'WLTC', kmPerL: 23 }, { cycle: 'WLTC', kmPerL: 23 }])
  const html = await readFile(new URL('../noah-90-hybrid-sg-seven-eight-seats.html', import.meta.url), 'utf8')
  for (const phrase of ['339万円', '1630kg', '23.0km/L', '1900mm制限', '6AA-ZWR90W', '中古販売価格ではなく']) assert.ok(html.includes(phrase), phrase)
})
