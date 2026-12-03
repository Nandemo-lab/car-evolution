import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase82ToyotaAlphard2005MzGFourSpecs } from '../src/phase82-toyota-alphard-2005-mz-g-four-specs.js'
import { phase81Alphard2005MzGRoofSafetyGuide } from '../src/data/phase81-alphard-2005-mz-g-roof-safety-guide.js'

test('2005 MZ and G seven-seat 4WD bodies are separate official records', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [mz, g] = phase82ToyotaAlphard2005MzGFourSpecs['alphard:0']
  assert.deepEqual([mz.code, mz.length, mz.width, mz.height, mz.seats, mz.weight, mz.fuelEconomy],
    ['TA-MNH15W', 4840, 1805, 1935, 7, 1960, { cycle: '10・15', kmPerL: 8.6 }])
  assert.deepEqual([g.code, g.length, g.width, g.height, g.seats, g.weight, g.fuelEconomy],
    ['TA-MNH15W', 4840, 1805, 1935, 7, 2010, { cycle: '10・15', kmPerL: 8.6 }])
  for (const row of [mz, g]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
})

test('existing MZ G page preserves drive-specific weight and catalog indoor height', async () => {
  const guide = phase81Alphard2005MzGRoofSafetyGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('10027299/') && html.includes('10027297/'))
  assert.ok(html.includes('1960kg') && html.includes('2010kg') && html.includes('1355mm') && html.includes('1390mm'))
  assert.ok(guide.fieldCheck.includes('4WD Gの公式室内高欄は1390mm'))
})
