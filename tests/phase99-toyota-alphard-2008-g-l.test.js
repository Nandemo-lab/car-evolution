import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase99ToyotaAlphard2008GLSpecs } from '../src/phase99-toyota-alphard-2008-g-l-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2008 350G L package FF and 4WD seven-seat physical rows are unique', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const rows = phase99ToyotaAlphard2008GLSpecs['alphard:1']
  assert.deepEqual(rows.map(({ code, length, width, height, seats, weight, drive, turningRadius, fuelEconomy }) =>
    [code, length, width, height, seats, weight, drive, turningRadius, fuelEconomy.kmPerL]), [
    ['DBA-GGH20W', 4850, 1830, 1890, 7, 2030, 'FF', 5.7, 9.2],
    ['DBA-GGH25W', 4850, 1830, 1905, 7, 2100, '4WD', 5.7, 9.1],
  ])
  for (const row of rows) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
})

test('same-drive G/L roof guide shows interior headroom and cycle boundary', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-350g-vs-l-ff-seven-roof')
  const html = await readFile(new URL('../alphard-20-2008-350g-vs-l-ff-seven-roof.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-240g-vs-350g-ff-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['1400mm', '1360mm', '52万円', '9.2km/L', '9.5km/L', 'ツインルーフ', '2100kg']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
  assert.ok(linked.includes('/alphard-20-2008-350g-vs-l-ff-seven-roof.html'))
})
