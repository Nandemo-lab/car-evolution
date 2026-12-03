import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2021 Corolla Cross hybrid S FF/E-Four guide separates official list price from used cost and garage clearance', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'corolla-cross-2021-hybrid-s-ff-efour-family')
  const rows = availableComparisonSpecs('corolla-cross', 0)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.weight, awd.weight], [1380, 1490])
  assert.deepEqual([ff.height, awd.height], [1620, 1620])
  const html = await readFile(new URL('../corolla-cross-2021-hybrid-s-ff-efour-family.html', import.meta.url), 'utf8')
  for (const phrase of ['275万円', '295万9千円', '20万9千円', '1650mm制限', '30mm', '片側ではなく合計25mm', '中古価格差']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
