import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase102ToyotaAlphard2008SCFourSevenSpecs } from '../src/phase102-toyota-alphard-2008-s-c-four-seven-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2008 350S and C package 4WD seven-seat records have distinct official weights', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const rows = phase102ToyotaAlphard2008SCFourSevenSpecs['alphard:1']
  assert.deepEqual(rows.map(({ code, length, width, height, seats, weight, drive, fuelEconomy }) =>
    [code, length, width, height, seats, weight, drive, fuelEconomy]), [
    ['DBA-GGH25W', 4865, 1840, 1915, 7, 2030, '4WD', { cycle: '10・15', kmPerL: 9.1 }],
    ['DBA-GGH25W', 4865, 1840, 1915, 7, 2080, '4WD', { cycle: '10・15', kmPerL: 9.1 }],
  ])
  for (const row of rows) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
})

test('existing FF seven-seat guide distinguishes 4WD counterpart and citations', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-350s-vs-c-ff-seven')
  const html = await readFile(new URL('../alphard-20-2008-350s-vs-c-ff-seven.html', import.meta.url), 'utf8')
  for (const phrase of ['393万円', '437万円', '2030kg', '2080kg', '1915mm', '9.1km/L', 'DBA-GGH25W']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
