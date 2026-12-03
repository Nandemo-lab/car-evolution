import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase70ToyotaHarrierV62000Specs } from '../src/phase70-toyota-harrier-v6-2000-specs.js'
import { phase70HarrierV6GFuelGuide } from '../src/data/phase70-harrier-v6-g-fuel-guide.js'

test('November 2000 V6 grade physical records are distinct and do not take 2.4L fuel', () => {
  const added = phase70ToyotaHarrierV62000Specs['harrier:0']
  const all = availableComparisonSpecs('harrier', 0)
  assert.equal(added.length, 3)
  assert.deepEqual(added.map(row => [row.code, row.height, row.weight, row.drive, row.fuelEconomy]), [
    ['TA-MCU10W', 1665, 1650, 'FF', { cycle: '10・15', kmPerL: 9.5 }],
    ['TA-MCU10W', 1665, 1630, 'FF', { cycle: '10・15', kmPerL: 9.5 }],
    ['TA-MCU15W', 1665, 1750, '4WD', { cycle: '10・15', kmPerL: 9.0 }],
  ])
  for (const row of added) {
    assert.deepEqual([row.length, row.width, row.wheelbase, row.turningRadius, row.seats], [4575, 1815, 2615, 5.7, 5])
    assert.ok(row.sourceCondition.includes('無鉛プレミアム'))
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.height === row.height && item.weight === row.weight && item.drive === row.drive).length, 1)
  }
  const g24 = all.find(row => row.source?.endsWith('/1008758/'))
  assert.equal(added[1].weight - g24.weight, 70)
  assert.deepEqual(g24.fuelEconomy, { cycle: '10・15', kmPerL: 10.6 })
  // FOUR G has the same physical values as the already registered FOUR iR.
  assert.ok(all.some(row => row.source?.endsWith('/1008754/') && row.code === 'TA-MCU15W' && row.weight === 1730))
  assert.ok(!all.some(row => row.source?.endsWith('/1008755/')))
})

test('V6 versus 2.4 G guide links original Toyota fuel/grade records and existing distinct guide', async () => {
  const guide = phase70HarrierV6GFuelGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('プレミアム') && html.includes('レギュラー') && html.includes('10・15'))
  assert.ok(html.includes('/harrier-2000-g-package-four-aero-ir-height-fuel.html'))
  assert.ok((await readFile(new URL('../cars/harrier.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
