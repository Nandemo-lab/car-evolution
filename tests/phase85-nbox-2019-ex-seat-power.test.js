import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase85HondaNbox2019ExSeatPowerSpecs } from '../src/phase85-honda-nbox-2019-ex-seat-power-specs.js'
import { phase85Nbox2019ExSeatPowerGuide } from '../src/data/phase85-nbox-2019-ex-seat-power-guide.js'

test('2019 super-slide EX and EX turbo keep distinct natural and forced aspiration conditions', async () => {
  const rows = phase85HondaNbox2019ExSeatPowerSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 930, 1790, 21.8], ['6BA-JF4', 990, 1815, 20.4],
      ['6BA-JF3', 940, 1790, 20.4], ['6BA-JF4', 1000, 1815, 19.4]])
  assert.ok(rows.every(row => row.grade.includes('助手席スーパースライド') && row.fuelEconomy.cycle === 'WLTC'))
  assert.deepEqual(rows.map(row => row.powertrain.includes('ターボ')), [false, false, true, true])
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase85Nbox2019ExSeatPowerGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('150,700円') && html.includes('助手席スーパースライド'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-gl-turbo-normal-vs-custom-wheel-cost.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase85Nbox2019ExSeatPowerGuide.slug}.html`))
  assert.ok(prior.includes('通常ボディとCustomの車重'))
})
