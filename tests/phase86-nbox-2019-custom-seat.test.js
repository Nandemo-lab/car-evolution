import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase86HondaNbox2019CustomSeatSpecs } from '../src/phase86-honda-nbox-2019-custom-seat-specs.js'
import { phase86Nbox2019CustomSeatGuide } from '../src/data/phase86-nbox-2019-custom-seat-guide.js'

test('2019 Custom natural G・L bench and G・EX super-slide preserve mass and same WLTC cycle', async () => {
  const rows = phase86HondaNbox2019CustomSeatSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 900, 1790, 21.8], ['6BA-JF4', 970, 1815, 20.4],
      ['6BA-JF4', 1000, 1815, 20.4]])
  assert.deepEqual(rows.map(row => row.grade.includes('助手席スーパースライド')), [false, false, true])
  assert.ok(rows.every(row => row.powertrain === 'S07B 0.658L ガソリン・CVT' && row.fuelEconomy.cycle === 'WLTC'))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase86Nbox2019CustomSeatGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('55,000円') && html.includes('助手席スーパースライド'))
  assert.ok(html.includes(rows[1].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-ex-vs-ex-turbo-super-slide-cost.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase86Nbox2019CustomSeatGuide.slug}.html`))
  assert.ok(prior.includes('150,700円'))
})
