import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase66ToyotaVoxyGsSpecs } from '../src/phase66-toyota-voxy-gs-specs.js'
import { phase66VoxyGsSeatsEquipmentGuide } from '../src/data/phase66-voxy-gs-seats-equipment-guide.js'

test('June 2010 Voxy G’s grades retain three distinct seat/weight configurations', () => {
  const rows = phase66ToyotaVoxyGsSpecs['voxy:1']
  const registered = availableComparisonSpecs('voxy', 1)
  assert.deepEqual(rows.map(row => [row.seats, row.weight, row.height]), [[8, 1600, 1820], [7, 1610, 1820], [7, 1620, 1820]])
  assert.ok(rows.every(row => row.code === 'DBA-ZRR70W' && row.drive === 'FF' && row.fuelEconomy.cycle === 'JC08' && row.fuelEconomy.kmPerL === 13.6))
  assert.deepEqual(rows.map(row => row.source.split('/').at(-2)), ['10061892', '10061889', '10061887'])
  for (const row of rows) assert.equal(registered.filter(item => item.source === row.source).length, 1)
  const fingerprints = rows.map(row => `${row.code}:${row.length}:${row.width}:${row.height}:${row.seats}:${row.weight}:${row.drive}`)
  assert.equal(new Set(fingerprints).size, 3)
  const standard = registered.find(row => row.source?.endsWith('/201004/10061841/'))
  assert.ok(standard)
  assert.equal(standard.height - rows[1].height, 30)
  assert.equal(comparableFuelEconomy(rows[0], rows[2]).difference, 0)
})

test('Voxy buyer guide links each official grade and checks seats, HID, 18-inch wheel', async () => {
  const guide = phase66VoxyGsSeatsEquipmentGuide
  assert.ok(guide.imageOmittedReason.includes('制作画像はありません'))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const source of guide.sources) assert.ok(html.includes(source[1]))
  assert.ok(html.includes('8人') && html.includes('7人') && html.includes('HID') && html.includes('18インチ'))
  const carHtml = await readFile(new URL('../cars/voxy.html', import.meta.url), 'utf8')
  assert.ok(carHtml.includes(`/${guide.slug}.html`))
})
