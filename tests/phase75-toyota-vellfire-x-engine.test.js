import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase75ToyotaVellfire2008XSpecs } from '../src/phase75-toyota-vellfire-2008-35x-specs.js'
import { phase75VellfireXEngineFuelGuide } from '../src/data/phase75-vellfire-x-engine-fuel-guide.js'

test('2008 X V6 exact specs are not duplicated and compare with the same-drive 2.4X', () => {
  const all = availableComparisonSpecs('vellfire', 0)
  const added = phase75ToyotaVellfire2008XSpecs['vellfire:0']
  assert.deepEqual(added.map(row => [row.code, row.height, row.weight, row.seats, row.fuelEconomy]), [
    ['DBA-GGH20W', 1890, 1920, 8, { cycle: '10・15', kmPerL: 9.5 }],
    ['DBA-GGH25W', 1905, 1990, 8, { cycle: '10・15', kmPerL: 9.4 }],
  ])
  for (const [index, suffix] of ['/10047790/', '/10047802/'].entries()) {
    const base = all.find(row => row.source?.endsWith(suffix)), row = added[index]
    assert.deepEqual([row.length, row.width, row.height, row.turningRadius, row.seats], [base.length, base.width, base.height, base.turningRadius, base.seats])
    assert.equal(row.weight - base.weight, index === 0 ? 70 : 60)
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('engine and fuel guide is paired to four Toyota source records and old V guide now states fuel cycle', async () => {
  const guide = phase75VellfireXEngineFuelGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('プレミアム') && html.includes('レギュラー') && html.includes('車検証'))
  const v = await readFile(new URL('../vellfire-20-2008-35v-ff-4wd-height.html', import.meta.url), 'utf8')
  assert.ok(v.includes('10・15 9.5 km/L') && v.includes('10・15 9.1 km/L') && v.includes(`/${guide.slug}.html`))
  assert.ok((await readFile(new URL('../cars/vellfire.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
