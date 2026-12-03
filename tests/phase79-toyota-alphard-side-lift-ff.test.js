import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase79ToyotaAlphard2002SideLiftFfSpecs } from '../src/phase79-toyota-alphard-2002-side-lift-ff-specs.js'
import { phase79AlphardSideLiftFfEngineGuide } from '../src/data/phase79-alphard-side-lift-ff-engine-guide.js'

test('official 2002 AX/MX FF side-lift seven-seat bodies differ from registered eight-seat and 4WD rows', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ax, mx] = phase79ToyotaAlphard2002SideLiftFfSpecs['alphard:0']
  assert.deepEqual([ax.code, ax.length, ax.width, ax.height, ax.turningRadius, ax.seats, ax.weight, ax.fuelEconomy],
    ['UA-ANH10W', 4800, 1805, 1935, 5.6, 7, 1820, { cycle: '10・15', kmPerL: 9.7 }])
  assert.deepEqual([mx.code, mx.length, mx.width, mx.height, mx.turningRadius, mx.seats, mx.weight, mx.fuelEconomy],
    ['TA-MNH10W', 4800, 1805, 1935, 5.6, 7, 1890, { cycle: '10・15', kmPerL: 8.9 }])
  for (const row of [ax, mx]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
  }
  assert.equal(all.find(row => row.source.endsWith('/1011210/')).fuelEconomy.kmPerL, 9.4)
})

test('side-lift buying guide and older 4WD guide explain operation and seven-seat boundaries', async () => {
  const guide = phase79AlphardSideLiftFfEngineGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('リフト') && html.includes('横余白') && html.includes('保証'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
  const existing = await readFile(new URL('../alphard-10-2002-ax-as-four-eight-garage.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('サイドリフト') && existing.includes('7人'))
})
