import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase97ToyotaAlphard2008SCFfSevenSpecs } from '../src/phase97-toyota-alphard-2008-s-c-ff-seven-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('May 2008 350S FF seven-seat C package retains its measured weight difference', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const rows = phase97ToyotaAlphard2008SCFfSevenSpecs['alphard:1']
  assert.deepEqual(rows.map(({ code, length, width, height, seats, weight, drive, fuelEconomy }) =>
    [code, length, width, height, seats, weight, drive, fuelEconomy.kmPerL]),
  [
    ['DBA-GGH20W', 4865, 1840, 1900, 7, 1950, 'FF', 9.5],
    ['DBA-GGH20W', 4865, 1840, 1900, 7, 2000, 'FF', 9.5],
  ])
  for (const row of rows) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
})

test('2008 seven-seat equipment guide cites both official rows and connects eight-seat branch', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-350s-vs-c-ff-seven')
  const html = await readFile(new URL('../alphard-20-2008-350s-vs-c-ff-seven.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-350s-ff-vs-four-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['44万円', '1950kg', '2000kg', '運転席と後席パワーシート', '9.5km/L', 'DBA-GGH20W']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
  assert.ok(linked.includes('/alphard-20-2008-350s-vs-c-ff-seven.html'))
})
