import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase88HondaNbox2020CustomLSpecs } from '../src/phase88-honda-nbox-2020-custom-l-specs.js'
import { phase88Nbox2020BodyLGuide } from '../src/data/phase88-nbox-2020-body-l-guide.js'

test('2020 Custom L unique physical rows and ordinary L option scope remain separate', async () => {
  const rows = phase88HondaNbox2020CustomLSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 910, 1790, 21.2], ['6BA-JF4', 970, 1815, 19.8]])
  assert.ok(rows.every(row => row.grade.includes('Custom L') && row.fuelEconomy.cycle === 'WLTC'))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase88Nbox2020BodyLGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('210,100円') && html.includes('セットオプション') && html.includes('14インチアルミ'))
  assert.ok(html.includes(rows[0].id) && html.includes('honda-202012-nbox-l-ff-phase87') && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2020-l-vs-l-turbo-right-door-parking.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase88Nbox2020BodyLGuide.slug}.html`))
  assert.ok(prior.includes('199,100円'))
})
