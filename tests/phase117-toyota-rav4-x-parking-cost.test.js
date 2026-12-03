import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2019 RAV4 X gas FF/4WD price, garage and fuel assumptions avoid hybrid representative image', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'rav4-50-x-gas-ff-vs-4wd-used')
  assert.equal(guide.image, '')
  const rows = availableComparisonSpecs('rav4', 0)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.width, awd.width], [1855, 1855])
  assert.deepEqual([ff.height, awd.height], [1685, 1685])
  assert.ok(Math.abs(10000 / 15.2 - 10000 / 15.8 - 25) < 1)
  const html = await readFile(new URL('../rav4-50-x-gas-ff-vs-4wd-used.html', import.meta.url), 'utf8')
  for (const phrase of ['2,608,200円', '2,835,000円', '226,800円', '1850mm制限', '左右合計', '約25L差', '3年・5年']) {
    assert.ok(html.includes(phrase), phrase)
  }
  assert.ok(!html.includes('axah54-2019-hybrid-g.webp'))
})
