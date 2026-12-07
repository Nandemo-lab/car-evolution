import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2014 VOXY ZS keeps seat and drive differences tied to distinct Toyota grades', async () => {
  const specs = availableComparisonSpecs('voxy', 2)
  const ids = [
    'toyota-201401-voxy-zs-ff-seven',
    'toyota-201401-voxy-zs-ff-eight',
    'toyota-201401-voxy-zs-four-seven',
  ]
  const rows = ids.map(id => specs.find(row => row.id === id))
  assert.ok(rows.every(Boolean))
  assert.deepEqual(rows.map(row => [row.code, row.seats, row.drive, row.height, row.weight, row.fuelEconomy.kmPerL]), [
    ['DBA-ZRR80W', 7, 'FF', 1825, 1600, 16],
    ['DBA-ZRR80W', 8, 'FF', 1825, 1600, 16],
    ['DBA-ZRR85W', 7, '4WD', 1870, 1680, 14.8],
  ])
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'JC08' && row.source.startsWith('https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/')))
  assert.equal(new Set(rows.map(row => row.source)).size, 3)
  const guide = await readFile(new URL('../voxy-80-90-model-codes.html', import.meta.url), 'utf8')
  assert.match(guide, /data-2014-zs-seat-drive-comparison/)
  assert.ok(ids.every(id => guide.includes(`Grade=${id}`)))
})
