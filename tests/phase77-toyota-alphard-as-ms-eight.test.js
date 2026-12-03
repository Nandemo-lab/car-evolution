import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase77ToyotaAlphard2002AsMsEightSpecs } from '../src/phase77-toyota-alphard-2002-as-ms-ff-eight-specs.js'
import { phase77AlphardAsMsFfEightFuelGuide } from '../src/data/phase77-alphard-as-ms-ff-eight-fuel-guide.js'

test('official 2002 AS/MS FF eight-seat bodies are distinct registered Toyota records', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [as, ms] = phase77ToyotaAlphard2002AsMsEightSpecs['alphard:0']
  assert.deepEqual([as.code, as.length, as.width, as.height, as.seats, as.weight, as.fuelEconomy],
    ['UA-ANH10W', 4845, 1830, 1935, 8, 1780, { cycle: '10・15', kmPerL: 9.7 }])
  assert.deepEqual([ms.code, ms.length, ms.width, ms.height, ms.seats, ms.weight, ms.fuelEconomy],
    ['TA-MNH10W', 4845, 1830, 1935, 8, 1850, { cycle: '10・15', kmPerL: 8.9 }])
  for (const row of [as, ms]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
  assert.equal(all.find(row => row.source.endsWith('/1011162/')).fuelEconomy.kmPerL, 8.9)
  assert.equal(all.find(row => row.source.endsWith('/1011174/')).fuelEconomy.kmPerL, 9.7)
})

test('AS/MS guide preserves fuel and seating context and is linked from Alphard', async () => {
  const guide = phase77AlphardAsMsFfEightFuelGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('プレミアム') && html.includes('レギュラー') && html.includes('8人'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
  const existing = await readFile(new URL('../alphard-10-2002-mz-vs-ms-seven-parking-width.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('8.9 km/L'))
})
