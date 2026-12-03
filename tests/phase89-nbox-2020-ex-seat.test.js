import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase89HondaNbox2020ExSeatSpecs } from '../src/phase89-honda-nbox-2020-ex-seat-specs.js'
import { phase89Nbox2020LvsExGuide } from '../src/data/phase89-nbox-2020-l-vs-ex-guide.js'

test('2020 natural EX super-slide rows keep seat, mass, WLTC and option distinctions', async () => {
  const rows = phase89HondaNbox2020ExSeatSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 930, 1790, 21.2], ['6BA-JF4', 990, 1815, 19.8]])
  assert.ok(rows.every(row => row.grade.includes('助手席スーパースライド') && row.fuelEconomy.cycle === 'WLTC'))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase89Nbox2020LvsExGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('99,000円') && html.includes('セットオプション') && html.includes('エアバッグ'))
  assert.ok(html.includes(rows[0].id) && html.includes('honda-202012-nbox-l-ff-phase87') && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2020-l-normal-vs-custom-side-airbag.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase89Nbox2020LvsExGuide.slug}.html`))
  assert.ok(prior.includes('210,100円'))
})
