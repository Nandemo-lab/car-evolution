import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase84HondaNbox2019BenchTurboSpecs } from '../src/phase84-honda-nbox-2019-bench-turbo-specs.js'
import { phase84Nbox2019BenchTurboGuide } from '../src/data/phase84-nbox-2019-bench-turbo-guide.js'

test('2019 G・L turbo bench normal and Custom keep their own mass, cycle and wheel decisions', async () => {
  const rows = phase84HondaNbox2019BenchTurboSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['6BA-JF3', 910, 1790, 20.4], ['6BA-JF4', 980, 1815, 19.4],
      ['6BA-JF3', 930, 1790, 20.2], ['6BA-JF4', 990, 1815, 19.0]])
  assert.deepEqual(rows.map(row => row.sourceTableColumn.includes('15インチ')), [false, false, true, true])
  assert.ok(rows.every(row => row.grade.includes('ベンチシート') && row.fuelEconomy.cycle === 'WLTC'))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase84Nbox2019BenchTurboGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('203,500円') && html.includes('14インチ') && html.includes('15インチ'))
  assert.ok(html.includes(rows[0].id) && html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf3-2019-sensing-camera-g-vs-custom-ex-turbo.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase84Nbox2019BenchTurboGuide.slug}.html`))
  assert.ok(prior.includes('通常の後席とスロープ仕様を分ける'))
})
