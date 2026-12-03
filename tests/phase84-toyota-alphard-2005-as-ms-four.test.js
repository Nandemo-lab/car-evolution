import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase84ToyotaAlphard2005AsMsFourSpecs } from '../src/phase84-toyota-alphard-2005-as-ms-four-specs.js'
import { phase84Alphard2005AsMsSevenFourFuelGuide } from '../src/data/phase84-alphard-2005-as-ms-seven-four-fuel-guide.js'

test('2005 AS/MS seven-seat 4WD records and existing FF fuel use individual Toyota conditions', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [as, ms] = phase84ToyotaAlphard2005AsMsFourSpecs['alphard:0']
  assert.deepEqual([as.code, as.length, as.width, as.height, as.turningRadius, as.seats, as.weight, as.fuelEconomy],
    ['DBA-ANH15W', 4865, 1830, 1935, 5.8, 7, 1890, { cycle: '10・15', kmPerL: 9.4 }])
  assert.deepEqual([ms.code, ms.length, ms.width, ms.height, ms.turningRadius, ms.seats, ms.weight, ms.fuelEconomy],
    ['TA-MNH15W', 4865, 1830, 1935, 5.8, 7, 1960, { cycle: '10・15', kmPerL: 8.6 }])
  for (const row of [as, ms]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.seats === row.seats && other.weight === row.weight).length, 1)
  }
  assert.deepEqual(all.find(row => row.source.endsWith('/200504/10027292/')).fuelEconomy, { cycle: '10・15', kmPerL: 9.7 })
  assert.deepEqual(all.find(row => row.source.endsWith('/200504/10027287/')).fuelEconomy, { cycle: '10・15', kmPerL: 8.9 })
})

test('2005 AS/MS guide differentiates fuel, seats and model-year body length', async () => {
  const guide = phase84Alphard2005AsMsSevenFourFuelGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('1790kg') && html.includes('1890kg') && html.includes('1860kg') && html.includes('1960kg'))
  assert.ok(html.includes('4845mm') && html.includes('4865mm') && html.includes('プレミアム'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
