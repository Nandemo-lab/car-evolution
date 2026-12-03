import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase71ToyotaVitzRs2000Specs } from '../src/phase71-toyota-vitz-rs-2000-specs.js'
import { phase71VitzRsThreeDoorUsedGuide } from '../src/data/phase71-vitz-rs-three-door-used-guide.js'

test('October 2000 first Vitz RS retains unique 3-door manual and automatic weights, height and exact old-cycle fuel', () => {
  const added = phase71ToyotaVitzRs2000Specs['yaris:0']
  const all = availableComparisonSpecs('yaris', 0)
  assert.deepEqual(added.map(row => [row.code, row.height, row.weight, row.turningRadius, row.fuelEconomy]), [
    ['TA-NCP10', 1500, 920, 4.9, { cycle: '10・15', kmPerL: 21.0 }],
    ['TA-NCP13', 1485, 960, 5.3, { cycle: '10・15', kmPerL: 15.2 }],
  ])
  for (const row of added) {
    assert.deepEqual([row.length, row.width, row.wheelbase, row.seats, row.drive], [3630, 1660, 2370, 5, 'FF'])
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.height === row.height && item.weight === row.weight && item.turningRadius === row.turningRadius).length, 1)
  }
  assert.ok(!all.some(row => row.source?.endsWith('/1008653/')), 'physical numeric duplicate 1.3 3-door 4AT was excluded')
  const manual15 = all.find(row => row.source?.endsWith('/1008650/'))
  const auto5door15 = all.find(row => row.source?.endsWith('/1008647/'))
  assert.equal(added[1].weight - manual15.weight, 20)
  assert.equal(auto5door15.weight - added[1].weight, 10)
})

test('Vitz 3-door purchase guide cites 1.3/1.5 and MT/AT primary records', async () => {
  const guide = phase71VitzRsThreeDoorUsedGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('4.9m') && html.includes('5.3m') && html.includes('21.0km/L'))
  assert.ok(html.includes('後席') && html.includes('クラッチ') && html.includes('3ドア'))
  assert.ok((await readFile(new URL('../cars/yaris.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
