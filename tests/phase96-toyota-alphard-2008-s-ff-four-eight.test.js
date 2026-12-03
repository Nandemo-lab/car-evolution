import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase96ToyotaAlphard2008SFfFourEightSpecs } from '../src/phase96-toyota-alphard-2008-s-ff-four-eight-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2008 Alphard 350S FF and 4WD eight-seat records are official and physically unique within model', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const [ff, four] = phase96ToyotaAlphard2008SFfFourEightSpecs['alphard:1']
  assert.deepEqual([ff.code, ff.length, ff.width, ff.height, ff.seats, ff.weight, ff.turningRadius, ff.fuelEconomy],
    ['DBA-GGH20W', 4865, 1840, 1900, 8, 1940, 5.9, { cycle: '10・15', kmPerL: 9.5 }])
  assert.deepEqual([four.code, four.length, four.width, four.height, four.seats, four.weight, four.turningRadius, four.fuelEconomy],
    ['DBA-GGH25W', 4865, 1840, 1915, 8, 2010, 5.9, { cycle: '10・15', kmPerL: 9.4 }])
  for (const row of [ff, four]) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.seats === row.seats && item.weight === row.weight).length, 1)
  }
})

test('350S eight-seat purchase guide keeps FF and 4WD condition and source links', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-350s-ff-vs-four-eight')
  const html = await readFile(new URL('../alphard-20-2008-350s-ff-vs-four-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-240g-vs-350g-ff-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['21万円', '1900mm', '1915mm', '1940kg', '2010kg', '9.5km/L', '9.4km/L', 'DBA-GGH25W']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
  assert.ok(linked.includes('/alphard-20-2008-350s-ff-vs-four-eight.html'))
})
