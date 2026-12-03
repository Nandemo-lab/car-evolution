import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase90HondaNbox2020ExTurboSpecs } from '../src/phase90-honda-nbox-2020-ex-turbo-specs.js'
import { phase90Nbox2020TurboSeatGuide } from '../src/data/phase90-nbox-2020-turbo-seat-guide.js'

test('2020 EX turbo and L turbo isolate super-slide value at equal drive and powertrain', async () => {
  const rows = phase90HondaNbox2020ExTurboSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 940, 1790, 20.2], ['6BA-JF4', 1000, 1815, 19.0]])
  assert.ok(rows.every(row => row.grade.includes('助手席スーパースライド') && row.powertrain.includes('ターボ') && row.fuelEconomy.cycle === 'WLTC'))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase90Nbox2020TurboSeatGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('50,600円') && html.includes('左右の電動ドア') && html.includes('助手席スーパースライド'))
  assert.ok(html.includes(rows[0].id) && html.includes('honda-202012-nbox-l-turbo-ff-phase87') && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2020-l-vs-ex-front-seat-door-airbag.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase90Nbox2020TurboSeatGuide.slug}.html`))
  assert.ok(prior.includes('99,000円'))
})
