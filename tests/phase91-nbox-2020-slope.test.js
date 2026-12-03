import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase91HondaNbox2020SlopeSpecs } from '../src/phase91-honda-nbox-2020-slope-specs.js'
import { phase91Nbox2020SlopeGuide } from '../src/data/phase91-nbox-2020-slope-guide.js'

test('2020 G and L slope preserve unique FF mass and skip measured duplicate L 4WD', async () => {
  const rows = phase91HondaNbox2020SlopeSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 940, 1790, 21.2], ['6BA-JF4', 1010, 1815, 19.8], ['6BA-JF3', 950, 1790, 21.2]])
  assert.ok(rows.every(row => row.grade.includes('スロープ仕様') && row.sourceTableColumn.includes('2060mm')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase91Nbox2020SlopeGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('119,000円') && html.includes('非課税') && html.includes('電動ウインチ'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-slope-g-vs-l-turbo-wheelchair-fit.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase91Nbox2020SlopeGuide.slug}.html`))
  assert.ok(prior.includes('CustomスロープLの装備'))
})
