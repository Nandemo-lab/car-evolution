import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2022 Voxy S-G FF/E-Four separates official list price, garage fit and standard fuel assumption', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'voxy-90-hybrid-sg-ff-efour-parking-height')
  const rows = availableComparisonSpecs('voxy', 3)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.height, awd.height], [1895, 1925])
  assert.deepEqual([ff.weight, awd.weight], [1640, 1690])
  assert.ok(Math.abs(10000 / 22 - 10000 / 23 - 20) < 1)
  const html = await readFile(new URL('../voxy-90-hybrid-sg-ff-efour-parking-height.html', import.meta.url), 'utf8')
  for (const phrase of ['344万円', '366万円', '22万円', '1900mm制限', '1950mm制限', '21.9km/L', '約20L差', '支払総額']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
