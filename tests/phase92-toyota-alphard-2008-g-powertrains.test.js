import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('four existing 350G rows keep each official premium fuel and 10・15 cycle', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const ids = [
    ['10047806', 'FF', 8, 9.5], ['10047804', 'FF', 7, 9.5],
    ['10047824', '4WD', 8, 9.4], ['10047823', '4WD', 7, 9.1],
  ]
  for (const [catalog, drive, seats, fuel] of ids) {
    const source = `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200805/${catalog}/`
    const rows = all.filter(row => row.source === source)
    assert.equal(rows.length, 1, source)
    assert.equal(rows[0].drive, drive)
    assert.equal(rows[0].seats, seats)
    assert.match(rows[0].powertrain, /プレミアムガソリン・6 Super ECT/)
    assert.deepEqual(rows[0].fuelEconomy, { cycle: '10・15', kmPerL: fuel })
  }
})

test('2008 240G and 350G FF eight guide separates fuel type and exact purchase terms', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-240g-vs-350g-ff-eight')
  const html = await readFile(new URL('../alphard-20-2008-240g-vs-350g-ff-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-240x-vs-240g-eight-ff.html', import.meta.url), 'utf8')
  for (const phrase of ['11.6km/L', '9.5km/L', 'レギュラー', 'プレミアム', '38万円', 'DBA-GGH20W', '距離÷11.6']) assert.ok(html.includes(phrase), phrase)
  assert.ok(linked.includes('/alphard-20-2008-240g-vs-350g-ff-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
