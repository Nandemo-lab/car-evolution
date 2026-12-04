import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase76ToyotaAlphard2002FourSpecs } from '../src/phase76-toyota-alphard-2002-ax-as-four-specs.js'
import { phase76AlphardAxAsFourEightGuide } from '../src/data/phase76-alphard-ax-as-four-eight-guide.js'

test('2002 Alphard G four-wheel-drive AX and AS have distinct Toyota bodies', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ax, as] = phase76ToyotaAlphard2002FourSpecs['alphard:0']
  assert.deepEqual([ax.code, ax.length, ax.width, ax.height, ax.turningRadius, ax.seats, ax.weight, ax.fuelEconomy],
    ['UA-ANH15W', 4800, 1805, 1935, 5.6, 8, 1870, { cycle: '10・15', kmPerL: 9.4 }])
  assert.deepEqual([as.code, as.length, as.width, as.height, as.turningRadius, as.seats, as.weight, as.fuelEconomy],
    ['UA-ANH15W', 4845, 1830, 1935, 5.8, 8, 1880, { cycle: '10・15', kmPerL: 9.4 }])
  for (const row of [ax, as]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('AX/AS garage guide and improved MZ FF/4WD guide cite confirmed fuel modes', async () => {
  const guide = phase76AlphardAxAsFourEightGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('HID') && html.includes('スポイラー') && html.includes('車検証'))
  const mz = await readFile(new URL('../alphard-10-2002-mz-ff-4wd-weight-height.html', import.meta.url), 'utf8')
  assert.ok(mz.includes('10・15 8.9 km/L') && mz.includes('10・15 8.6 km/L'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
