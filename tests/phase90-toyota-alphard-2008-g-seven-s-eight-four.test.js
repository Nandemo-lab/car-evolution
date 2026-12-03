import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase90ToyotaAlphard2008GSevenSEightFourSpecs } from '../src/phase90-toyota-alphard-2008-g-seven-s-eight-four-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('August 2008 240G seven and 240S eight are distinct verified 4WD bodies', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const [gSeven, sEight] = phase90ToyotaAlphard2008GSevenSEightFourSpecs['alphard:1']
  assert.deepEqual([gSeven.code, gSeven.length, gSeven.width, gSeven.height, gSeven.turningRadius, gSeven.seats, gSeven.weight, gSeven.fuelEconomy],
    ['DBA-ANH25W', 4850, 1830, 1905, 5.7, 7, 1960, { cycle: '10・15', kmPerL: 11.4 }])
  assert.deepEqual([sEight.code, sEight.length, sEight.width, sEight.height, sEight.turningRadius, sEight.seats, sEight.weight, sEight.fuelEconomy],
    ['DBA-ANH25W', 4865, 1840, 1915, 5.9, 8, 1950, { cycle: '10・15', kmPerL: 11.4 }])
  for (const row of [gSeven, sEight]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
  const existing = all.find(row => row.source?.endsWith('/200808/10047793/'))
  assert.equal(existing.seats, 8)
  assert.equal(existing.weight, 1950)
  assert.deepEqual(existing.fuelEconomy, { cycle: '10・15', kmPerL: 11.4 })
})

test('seven versus eight-seat guide accounts for 240S body and links exact source rows', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-240g-four-seven-vs-eight')
  const html = await readFile(new URL('../alphard-20-2008-240g-four-seven-vs-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-240x-ff-vs-four-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['1960kg', '1950kg', '1905mm', '1915mm', '5.9m', '11.4km/L', '10・15']) {
    assert.ok(html.includes(phrase), phrase)
  }
  assert.ok(linked.includes('/alphard-20-2008-240g-four-seven-vs-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
