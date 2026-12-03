import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase81HondaNbox2019SensingSpecs } from '../src/phase81-honda-nbox-2019-sensing-specs.js'
import { phase81Nbox2019SensingGuide } from '../src/data/phase81-nbox-2019-sensing-guide.js'

test('2019 N-BOX SENSING-equipped G and Custom EX turbo keep WLTC and seat variants', async () => {
  const rows = phase81HondaNbox2019SensingSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]), [
    ['6BA-JF3', 890, 1790, 21.8], ['6BA-JF4', 950, 1815, 20.4],
    ['6BA-JF3', 960, 1790, 20.2], ['6BA-JF4', 1020, 1815, 19.0],
  ])
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'WLTC' && row.grade.includes('SENSING装着車')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  const html = await readFile(new URL(`../${phase81Nbox2019SensingGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('30万') && html.includes('100万') && html.includes('旧型のJC08'))
  assert.ok(html.includes('非装着') && html.includes(rows[2].id) && !html.includes('<img '))
  const previous = await readFile(new URL('../nbox-jf3-2017-custom-gl-vs-ex-front-seat-family.html', import.meta.url), 'utf8')
  assert.ok(previous.includes(`${phase81Nbox2019SensingGuide.slug}.html`))
})
