import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2019 Voxy ZS seating choice distinguishes list price while retaining equal body and weight', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'voxy-80-zs-seven-eight-seats-used')
  const rows = availableComparisonSpecs('voxy', 2)
  const seven = rows.find(item => item.id === guide.left)
  const eight = rows.find(item => item.id === guide.right)
  assert.deepEqual([seven.seats, eight.seats], [7, 8])
  assert.deepEqual([seven.weight, eight.weight], [1600, 1600])
  const html = await readFile(new URL('../voxy-80-zs-seven-eight-seats-used.html', import.meta.url), 'utf8')
  for (const phrase of ['2,792,880円', '2,762,640円', '30,240円', '1800mm制限', '1850mm制限', 'DBA-ZRR80W', '中古価格差とは扱いません']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
