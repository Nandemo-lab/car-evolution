import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase92HondaNbox2020SlopeTurboSpecs } from '../src/phase92-honda-nbox-2020-slope-turbo-specs.js'
import { phase92Nbox2020SlopeTurboGuide } from '../src/data/phase92-nbox-2020-slope-turbo-guide.js'

test('2020 L turbo slope distinguishes standard mass, cycle and welfare price from natural L', async () => {
  const rows = phase92HondaNbox2020SlopeTurboSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 980, 1790, 20.2], ['6BA-JF4', 1030, 1815, 19.0]])
  assert.ok(rows.every(row => row.grade.includes('スロープ仕様') && row.powertrain.includes('ターボ') && row.sourceTableColumn.includes('2060mm')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase92Nbox2020SlopeTurboGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('181,000円') && html.includes('非課税') && html.includes('電動ウインチ'))
  assert.ok(html.includes(rows[0].id) && html.includes('honda-202012-nbox-slope-l-ff-phase91') && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2020-g-slope-vs-l-slope-wheelchair-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase92Nbox2020SlopeTurboGuide.slug}.html`))
  assert.ok(prior.includes('119,000円'))
})
