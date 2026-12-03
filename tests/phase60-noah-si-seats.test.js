import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase60NoahSiSeatsGuide } from '../src/data/phase60-noah-si-seats-guide.js'

test('2010 Noah Si 4WD eight seats is a distinct Toyota grade row', async () => {
  const rows = availableComparisonSpecs('noah', 1)
  const seven4wd = rows.find(row => row.source?.endsWith('/201004/10061842/'))
  const eight4wd = rows.find(row => row.source?.endsWith('/201004/10061846/'))
  const sevenFf = rows.find(row => row.source?.endsWith('/201004/10061840/'))
  assert.equal(rows.filter(row => row.source === eight4wd.source).length, 1)
  assert.deepEqual([seven4wd.seats, eight4wd.seats, sevenFf.seats], [7, 8, 7])
  assert.deepEqual([seven4wd.weight, eight4wd.weight, sevenFf.weight], [1680, 1690, 1600])
  assert.deepEqual([seven4wd.code, eight4wd.code, sevenFf.code], ['DBA-ZRR75W', 'DBA-ZRR75W', 'DBA-ZRR70W'])
  assert.deepEqual([seven4wd.height, eight4wd.height, sevenFf.height], [1875, 1875, 1850])
  assert.equal(comparableFuelEconomy(sevenFf, eight4wd).difference, 1.2)
  assert.equal(phase60NoahSiSeatsGuide.imageOmittedReason.includes('制作画像はありません'), true)
  const html = await readFile(new URL('../noah-70-2010-si-seven-eight-4wd-parking.html', import.meta.url), 'utf8')
  for (const row of [seven4wd, eight4wd, sevenFf]) assert.ok(html.includes(row.source))
  assert.ok(html.includes('乗車定員') && html.includes('1720mm'))
})
