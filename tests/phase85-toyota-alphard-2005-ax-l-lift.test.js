import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase85ToyotaAlphard2005AxLLiftSpecs } from '../src/phase85-toyota-alphard-2005-ax-l-lift-specs.js'
import { phase83Alphard2005MxLLiftAccessGuide } from '../src/data/phase83-alphard-2005-mx-l-lift-access-guide.js'

test('2005 AX L side-lift FF and 4WD use sourced 2.4L seven-seat bodies', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [ff, four] = phase85ToyotaAlphard2005AxLLiftSpecs['alphard:0']
  assert.deepEqual([ff.code, ff.length, ff.width, ff.height, ff.turningRadius, ff.seats, ff.weight, ff.fuelEconomy],
    ['DBA-ANH10W', 4840, 1805, 1935, 5.6, 7, 1830, { cycle: '10・15', kmPerL: 9.7 }])
  assert.deepEqual([four.code, four.length, four.width, four.height, four.turningRadius, four.seats, four.weight, four.fuelEconomy],
    ['DBA-ANH15W', 4840, 1805, 1935, 5.6, 7, 1930, { cycle: '10・15', kmPerL: 9.4 }])
  for (const row of [ff, four]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.seats === row.seats && other.weight === row.weight).length, 1)
  }
  assert.deepEqual(all.find(row => row.source.endsWith('/200504/10027313/')).fuelEconomy, { cycle: '10・15', kmPerL: 9.4 })
})

test('existing 2005 MX L guide now compares AX L alternative without changing its canonical URL', async () => {
  const guide = phase83Alphard2005MxLLiftAccessGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('1830kg') && html.includes('1930kg') && html.includes('1900kg') && html.includes('2000kg'))
  assert.ok(html.includes('レギュラー') && html.includes('プレミアム') && html.includes('50kg'))
  assert.ok((await readFile(new URL('../cars/alphard.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
