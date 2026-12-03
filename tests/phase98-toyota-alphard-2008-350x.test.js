import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase98ToyotaAlphard2008350XSpecs } from '../src/phase98-toyota-alphard-2008-350x-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2008 350X FF and 4WD measured rows are unique within Alphard', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const rows = phase98ToyotaAlphard2008350XSpecs['alphard:1']
  assert.deepEqual(rows.map(({ code, length, width, height, seats, weight, drive, turningRadius, fuelEconomy }) =>
    [code, length, width, height, seats, weight, drive, turningRadius, fuelEconomy]), [
    ['DBA-GGH20W', 4850, 1830, 1890, 8, 1920, 'FF', 5.7, { cycle: '10・15', kmPerL: 9.5 }],
    ['DBA-GGH25W', 4850, 1830, 1905, 8, 1990, '4WD', 5.7, { cycle: '10・15', kmPerL: 9.4 }],
  ])
  for (const row of rows) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
})

test('350X versus 350S guide fixes the same FF eight-seat condition', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-350x-vs-350s-ff-eight')
  const html = await readFile(new URL('../alphard-20-2008-350x-vs-350s-ff-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-350s-ff-vs-four-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['338万円', '368万円', '1830mm', '1840mm', '17インチ', '18インチ', '9.5km/L', '1990kg']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
  assert.ok(linked.includes('/alphard-20-2008-350x-vs-350s-ff-eight.html'))
})
