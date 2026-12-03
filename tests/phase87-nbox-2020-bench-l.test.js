import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase87HondaNbox2020BenchLSpecs } from '../src/phase87-honda-nbox-2020-bench-l-specs.js'
import { phase87Nbox2020BenchLGuide } from '../src/data/phase87-nbox-2020-bench-l-guide.js'

test('2020 changed L and L turbo retain annual WLTC and door option conditions', async () => {
  const rows = phase87HondaNbox2020BenchLSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 900, 1790, 21.2], ['6BA-JF4', 960, 1815, 19.8],
      ['6BA-JF3', 910, 1790, 20.2], ['6BA-JF4', 980, 1815, 19.0]])
  assert.ok(rows.every(row => row.grade.includes('2020年12月') && row.fuelEconomy.cycle === 'WLTC'))
  assert.deepEqual(rows.map(row => row.powertrain.includes('ターボ')), [false, false, true, true])
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase87Nbox2020BenchLGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('199,100円') && html.includes('セットオプション') && html.includes('パーキングセンサー'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-gl-turbo-normal-vs-custom-wheel-cost.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase87Nbox2020BenchLGuide.slug}.html`))
  assert.ok(prior.includes('助手席の前後移動を必要条件にするなら'))
})
