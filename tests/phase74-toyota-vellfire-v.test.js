import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase74ToyotaVellfire2008VSpecs } from '../src/phase74-toyota-vellfire-2008-v-specs.js'
import { phase74VellfireVSeatsEquipmentGuide } from '../src/data/phase74-vellfire-v-seats-equipment-guide.js'

test('Toyota 2008 V seven/eight records differ in seats and mass without physical duplicates', () => {
  const all = availableComparisonSpecs('vellfire', 0)
  const added = phase74ToyotaVellfire2008VSpecs['vellfire:0']
  const ffSeven = all.find(row => row.source?.endsWith('/10047781/'))
  assert.deepEqual(added.map(row => [row.code, row.height, row.seats, row.weight, row.fuelEconomy]), [
    ['DBA-ANH20W', 1890, 8, 1890, { cycle: '10・15', kmPerL: 11.6 }],
    ['DBA-ANH25W', 1905, 7, 1960, { cycle: '10・15', kmPerL: 11.4 }],
    ['DBA-ANH25W', 1905, 8, 1950, { cycle: '10・15', kmPerL: 11.4 }],
  ])
  assert.equal(ffSeven.weight - added[0].weight, 10)
  assert.deepEqual(ffSeven.fuelEconomy, added[0].fuelEconomy)
  assert.equal(added[1].weight - added[2].weight, 10)
  for (const row of added) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('V seating guide and corrected existing comparison disclose the eight-seat alternative', async () => {
  const guide = phase74VellfireVSeatsEquipmentGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('パワーシート') && html.includes('クルーズコントロール') && html.includes('車検証'))
  const previous = await readFile(new URL('../vellfire-20-2008-24v-seven-vs-24z-eight.html', import.meta.url), 'utf8')
  assert.ok(previous.includes('2.4Vにも7人と8人') && previous.includes('10・15 11.6 km/L'))
  assert.ok(previous.includes(`/${guide.slug}.html`))
  assert.ok((await readFile(new URL('../cars/vellfire.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
