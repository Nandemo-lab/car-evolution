import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase64ToyotaNoahGsSpecs } from '../src/phase64-toyota-noah-gs-specs.js'
import { phase64NoahGsHeightGuide } from '../src/data/phase64-noah-gs-height-guide.js'
import { phase65HarrierHybridWeightGuide } from '../src/data/phase65-harrier-hybrid-weight-guide.js'

test('2010 Noah Si G’s and EDGE retain verified height, weight and economy', async () => {
  const rows = phase64ToyotaNoahGsSpecs['noah:1']
  const all = availableComparisonSpecs('noah', 1)
  const normal = all.find(row => row.source?.endsWith('/201004/10061840/'))
  assert.deepEqual(rows.map(row => row.weight), [1610, 1620])
  assert.deepEqual(rows.map(row => row.height), [1820, 1820])
  assert.deepEqual(rows.map(row => row.fuelEconomy), [{ cycle: 'JC08', kmPerL: 13.6 }, { cycle: 'JC08', kmPerL: 13.6 }])
  assert.equal(normal.height - rows[0].height, 30)
  assert.equal(comparableFuelEconomy(normal, rows[1]).difference, 0)
  for (const row of rows) assert.equal(all.filter(item => item.source === row.source).length, 1)
  const html = await readFile(new URL('../noah-70-2010-si-gs-edge-height-tires.html', import.meta.url), 'utf8')
  for (const row of [normal, ...rows]) assert.ok(html.includes(row.source))
  assert.ok(html.includes('205/60R16') && html.includes('215/45R18'))
  assert.ok(phase64NoahGsHeightGuide.imageOmittedReason.includes('制作画像はありません'))
})

test('2005 Harrier hybrid three packages share fuel but differ in curb weight', async () => {
  const all = availableComparisonSpecs('harrier', 1)
  const ids = ['10026780', '10026781', '10026782']
  const rows = ids.map(id => all.find(row => row.source?.endsWith(`/200503/${id}/`)))
  assert.deepEqual(rows.map(row => row.weight), [1930, 1950, 1960])
  assert.deepEqual(rows.map(row => row.code), ['DAA-MHU38W', 'DAA-MHU38W', 'DAA-MHU38W'])
  assert.deepEqual(rows.map(row => row.fuelEconomy), Array(3).fill({ cycle: '10・15', kmPerL: 17.8 }))
  assert.equal(comparableFuelEconomy(rows[0], rows[2]).difference, 0)
  const html = await readFile(new URL('../harrier-hybrid-2005-base-l-premiums-garage-weight.html', import.meta.url), 'utf8')
  for (const row of rows) assert.ok(html.includes(row.source))
  assert.ok(html.includes('プレミアム') && html.includes('1930kg') && html.includes('1960kg'))
  assert.ok(phase65HarrierHybridWeightGuide.imageOmittedReason.includes('制作画像はありません'))
})
