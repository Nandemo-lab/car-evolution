import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2020 Yaris hybrid X guide keeps garage fit and annual fuel assumption distinct', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'yaris-2020-hybrid-x-ff-efour-parking')
  const rows = availableComparisonSpecs('yaris', 3)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.height, awd.height], [1500, 1515])
  assert.deepEqual([ff.weight, awd.weight], [1050, 1160])
  assert.ok(Math.abs(10000 / 30.2 - 10000 / 36 - 53) < 1)
  const html = await readFile(new URL('../yaris-2020-hybrid-x-ff-efour-parking.html', import.meta.url), 'utf8')
  for (const phrase of ['1,998,000円', '2,241,000円', '243,000円', '高さ1500mm制限', '余裕0mm', '約53L差', '燃料単価']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
