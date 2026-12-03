import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase88ToyotaAlphard2008XGFfEightSpecs } from '../src/phase88-toyota-alphard-2008-240x-g-ff-eight-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('May 2008 240X and 240G FF eight-seat physical catalog rows are unique', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const [x, g] = phase88ToyotaAlphard2008XGFfEightSpecs['alphard:1']
  assert.deepEqual([x.weight, g.weight], [1850, 1890])
  for (const row of [x, g]) {
    assert.deepEqual([row.code, row.length, row.width, row.height, row.wheelbase, row.turningRadius, row.seats, row.drive, row.fuelEconomy],
      ['DBA-ANH20W', 4850, 1830, 1890, 2950, 5.7, 8, 'FF', { cycle: '10・15', kmPerL: 11.6 }])
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
  assert.notEqual(x.source, g.source)
})

test('existing 240X versus 240G page has parking, fuel cycle, equipment and individual sources', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-240x-vs-240g-eight-ff')
  const html = await readFile(new URL('../alphard-20-2008-240x-vs-240g-eight-ff.html', import.meta.url), 'utf8')
  for (const phrase of ['1850kg', '1890kg', '4850×1830×1890mm', '5.7m', '11.6km/L', '10・15', 'クルーズコントロール']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const row of phase88ToyotaAlphard2008XGFfEightSpecs['alphard:1']) {
    assert.ok(page.sources.some(([, url]) => url === row.source), row.source)
    assert.ok(html.includes(row.source), row.source)
  }
})
