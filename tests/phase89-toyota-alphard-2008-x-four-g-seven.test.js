import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase89ToyotaAlphard2008XFourGSevenSpecs } from '../src/phase89-toyota-alphard-2008-x-four-g-seven-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('240X 4WD eight and 240G FF seven have separate exact Toyota catalog rows', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const [four, seven] = phase89ToyotaAlphard2008XFourGSevenSpecs['alphard:1']
  assert.deepEqual([four.code, four.height, four.seats, four.weight, four.drive, four.fuelEconomy],
    ['DBA-ANH25W', 1905, 8, 1930, '4WD', { cycle: '10・15', kmPerL: 11.4 }])
  assert.deepEqual([seven.code, seven.height, seven.seats, seven.weight, seven.drive, seven.fuelEconomy],
    ['DBA-ANH20W', 1890, 7, 1900, 'FF', { cycle: '10・15', kmPerL: 11.6 }])
  for (const row of [four, seven]) {
    assert.deepEqual([row.length, row.width, row.wheelbase, row.turningRadius], [4850, 1830, 2950, 5.7])
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('new FF versus 4WD guide preserves year, seat, cycle and sources', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-240x-ff-vs-four-eight')
  const html = await readFile(new URL('../alphard-20-2008-240x-ff-vs-four-eight.html', import.meta.url), 'utf8')
  const existing = await readFile(new URL('../alphard-20-2008-240x-vs-240g-eight-ff.html', import.meta.url), 'utf8')
  for (const phrase of ['1850kg', '1930kg', '1890mm', '1905mm', '11.6km/L', '11.4km/L', '10・15', 'DBA-ANH25W']) {
    assert.ok(html.includes(phrase), phrase)
  }
  assert.ok(existing.includes('/alphard-20-2008-240x-ff-vs-four-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
