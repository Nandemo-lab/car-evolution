import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase82HondaNbox2019SlopeSpecs } from '../src/phase82-honda-nbox-2019-slope-specs.js'
import { phase82Nbox2019SlopeGuide } from '../src/data/phase82-nbox-2019-slope-guide.js'

test('2019 N-BOX slope separates standard mass from optional maximum and normal cabin', async () => {
  const rows = phase82HondaNbox2019SlopeSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]), [
    ['6BA-JF3', 940, 1790, 21.8], ['6BA-JF4', 1010, 1815, 20.4],
    ['6BA-JF3', 970, 1790, 20.4], ['6BA-JF4', 1030, 1815, 19.4],
  ])
  assert.ok(rows.every(row => row.grade.includes('スロープ仕様') && row.sourceTableColumn.includes('2060mm')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase82Nbox2019SlopeGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('ウインチ') && html.includes('2060mm') && html.includes('非課税'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-sensing-camera-g-vs-custom-ex-turbo.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase82Nbox2019SlopeGuide.slug}.html`))
})
