import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase68ToyotaAquaSientaSpecs } from '../src/phase68-toyota-aqua-sienta-specs.js'
import { phase68AquaGsTurningGuide } from '../src/data/phase68-aqua-gs-turning-guide.js'

test('2013 Aqua G’s keeps its unknown official fuel field and distinct height', () => {
  const row = phase68ToyotaAquaSientaSpecs['aqua:0'][0]
  const all = availableComparisonSpecs('aqua', 0)
  assert.deepEqual([row.length, row.width, row.height, row.weight, row.turningRadius], [4055, 1695, 1420, 1110, 5.8])
  assert.equal(row.fuelEconomy, undefined)
  assert.equal(all.filter(item => item.source === row.source).length, 1)
  const nextYear = all.find(item => item.source?.endsWith('/201412/10094674/'))
  assert.equal(nextYear.height - row.height, 10)
})

test('2003 Sienta G FF is physically distinct, preserving exact 10-15 mode', () => {
  const row = phase68ToyotaAquaSientaSpecs['sienta:0'][0]
  const all = availableComparisonSpecs('sienta', 0)
  assert.deepEqual([row.code, row.weight, row.height, row.turningRadius, row.fuelEconomy], ['UA-NCP81G', 1220, 1670, 5.2, { cycle: '10・15', kmPerL: 19 }])
  assert.equal(all.filter(item => item.source === row.source).length, 1)
  const x = all.find(item => item.source?.endsWith('/200309/10012627/'))
  const g4 = all.find(item => item.source?.endsWith('/200309/10012626/'))
  assert.equal(row.weight - x.weight, 10)
  assert.equal(g4.weight - row.weight, 100)
})

test('Aqua guide and improved Sienta page separate known and unknown fuel', async () => {
  const guide = phase68AquaGsTurningGuide
  const aqua = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(aqua.includes(source))
  assert.ok(aqua.includes('5.8m') && aqua.includes('空欄'))
  const sienta = await readFile(new URL('../sienta-2003-x-ff-4wd-small-turn.html', import.meta.url), 'utf8')
  for (const id of ['10012625', '10012626', '10012627', '10012629']) assert.ok(sienta.includes(id))
  assert.ok(sienta.includes('19.0 km/L') && sienta.includes('14.0 km/L') && sienta.includes('1220kg'))
  assert.ok((await readFile(new URL('../cars/aqua.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
