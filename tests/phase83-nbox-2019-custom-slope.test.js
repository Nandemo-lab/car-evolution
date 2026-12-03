import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase83HondaNbox2019CustomSlopeSpecs } from '../src/phase83-honda-nbox-2019-custom-slope-specs.js'
import { phase83Nbox2019CustomSlopeGuide } from '../src/data/phase83-nbox-2019-custom-slope-guide.js'

test('2019 Custom slope mass and no-tax price remain distinct from ordinary slope', async () => {
  const rows = phase83HondaNbox2019CustomSlopeSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  const plain = all.filter(row => /^honda-201910-nbox-slope-g-(ff|4wd)-phase82$/.test(row.id))
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 960, 1790, 21.8], ['6BA-JF4', 1020, 1815, 20.4]])
  assert.deepEqual(plain.map(row => row.weight), [940, 1010])
  assert.ok(rows.every(row => row.grade.includes('スロープ仕様') && row.sourceTableColumn.includes('2060mm')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase83Nbox2019CustomSlopeGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('199,800円') && html.includes('ウインチ') && html.includes('非課税'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[1].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-slope-g-vs-l-turbo-wheelchair-fit.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase83Nbox2019CustomSlopeGuide.slug}.html`))
})
