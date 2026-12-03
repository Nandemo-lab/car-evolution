import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase72ToyotaVellfire2008XSpecs } from '../src/phase72-toyota-vellfire-2008-x-specs.js'
import { phase72Vellfire24XZEightGuide } from '../src/data/phase72-vellfire-24x-z-eight-guide.js'

test('2008 Vellfire 2.4X eight-seat FF and 4WD preserve distinct official parking dimensions', () => {
  const added = phase72ToyotaVellfire2008XSpecs['vellfire:0']
  const all = availableComparisonSpecs('vellfire', 0)
  assert.deepEqual(added.map(row => [row.code, row.length, row.width, row.height, row.weight, row.turningRadius, row.seats, row.fuelEconomy]), [
    ['DBA-ANH20W', 4850, 1830, 1890, 1850, 5.7, 8, { cycle: '10・15', kmPerL: 11.6 }],
    ['DBA-ANH25W', 4850, 1830, 1905, 1930, 5.7, 8, { cycle: '10・15', kmPerL: 11.4 }],
  ])
  for (const row of added) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
  const zFF = all.find(row => row.source?.endsWith('/10047788/'))
  const z4 = all.find(row => row.source?.endsWith('/10047801/'))
  for (const [x, z] of [[added[0], zFF], [added[1], z4]]) {
    assert.deepEqual([z.length - x.length, z.width - x.width, z.height - x.height], [15, 10, 10])
    assert.ok(Math.abs((z.turningRadius - x.turningRadius) - 0.2) < 1e-9)
    assert.deepEqual(z.fuelEconomy, x.fuelEconomy)
  }
})

test('2.4X versus 2.4Z guide connects exact same-drive eight-seat records and vehicle page', async () => {
  const guide = phase72Vellfire24XZEightGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('5.7m') && html.includes('5.9m') && html.includes('8人乗り'))
  assert.ok(html.includes('柱') && html.includes('現車') && html.includes('4WD'))
  assert.ok((await readFile(new URL('../cars/vellfire.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
