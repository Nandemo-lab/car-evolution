import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase87Alphard2005AxLOptionsGuide } from '../src/data/phase87-alphard-2005-ax-l-options-guide.js'

test('AX L representative uses its own 2005 Toyota fuel record without physical duplicate', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const representative = all.find(row => row.id === 'representative')
  assert.equal(representative.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200504/10027294/')
  assert.deepEqual([representative.code, representative.weight, representative.drive, representative.fuelEconomy],
    ['DBA-ANH10W', 1780, 'FF', { cycle: '10・15', kmPerL: 9.7 }])
  assert.equal(all.filter(row => row.source === representative.source).length, 1)
  assert.equal(all.filter(row => row.source.endsWith('/200504/10027313/')).length, 1)
  assert.equal(all.some(row => row.source.endsWith('/200504/10027296/') || row.source.endsWith('/200504/10027316/')), false)
})

test('AX/AX L guide documents option availability and historical price separately', async () => {
  const guide = phase87Alphard2005AxLOptionsGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('16インチアルミ') && html.includes('ムーンルーフ') && html.includes('8.4万円'))
  assert.ok(html.includes('発売当時') && html.includes('中古車'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
