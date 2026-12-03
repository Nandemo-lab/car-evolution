import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase69ToyotaHarrier2000Specs } from '../src/phase69-toyota-harrier-2000-specs.js'
import { phase69HarrierFirstGAeroGuide } from '../src/data/phase69-harrier-first-g-aero-guide.js'

test('2000 first Harrier grades preserve distinct physical variants and exact fuel cycle', () => {
  const added = phase69ToyotaHarrier2000Specs['harrier:0']
  const all = availableComparisonSpecs('harrier', 0)
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(row => [row.code, row.height, row.weight, row.drive, row.fuelEconomy]), [
    ['TA-ACU10W', 1665, 1560, 'FF', { cycle: '10・15', kmPerL: 10.6 }],
    ['TA-ACU15W', 1665, 1660, '4WD', { cycle: '10・15', kmPerL: 10.0 }],
    ['TA-ACU10W', 1650, 1580, 'FF', { cycle: '10・15', kmPerL: 10.6 }],
    ['TA-ACU10W', 1650, 1560, 'FF', { cycle: '10・15', kmPerL: 10.6 }],
  ])
  for (const row of added) {
    assert.deepEqual([row.length, row.width, row.wheelbase, row.turningRadius, row.seats], [4575, 1815, 2615, 5.7, 5])
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.height === row.height && item.weight === row.weight && item.drive === row.drive).length, 1)
  }
})

test('first Harrier G and Aero decision guide cites each Toyota record and year-specific tradeoffs', async () => {
  const guide = phase69HarrierFirstGAeroGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('10・15') && html.includes('1665mm') && html.includes('1650mm'))
  assert.ok(html.includes('同じ型式') && html.includes('駆動系') && html.includes('ルーフ用品'))
  const car = await readFile(new URL('../cars/harrier.html', import.meta.url), 'utf8')
  assert.ok(car.includes(`/${guide.slug}.html`))
})
