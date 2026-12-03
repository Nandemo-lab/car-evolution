import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase78HondaStepwgn2011HddSmartSpecs } from '../src/phase78-honda-stepwgn-2011-hdd-smart-specs.js'
import { phase78Stepwgn2011HddSmartGuide } from '../src/data/phase78-stepwgn-2011-hdd-smart-guide.js'

test('2011 RK HDD Smart Style keeps standard FF and 4WD specifications separate', async () => {
  const rows = phase78HondaStepwgn2011HddSmartSpecs['stepwgn:3']
  const all = availableComparisonSpecs('stepwgn', 3)
  assert.deepEqual(rows.map(row => [row.code, row.height, row.weight, row.fuelEconomy.kmPerL]),
    [['DBA-RK1', 1815, 1610, 13.4], ['DBA-RK2', 1830, 1680, 11.6]])
  assert.ok(rows.every(row => row.seats === 8 && row.sourceTableColumn.includes('15-inch')))
  for (const row of rows) assert.equal(all.filter(spec => spec.id === row.id).length, 1)
  const older = all.find(row => row.id === 'honda-201203-stepwgn-smart-style-4wd')
  assert.equal(older.weight, 1670)
  assert.equal(rows[1].weight - older.weight, 10)

  const html = await readFile(new URL(`../${phase78Stepwgn2011HddSmartGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('21万円') && html.includes('リアカメラ') && html.includes('1830mm'))
  assert.ok(html.includes('メーカーオプション') && html.includes('5AT'))
  assert.ok(html.includes(rows[1].id) && !html.includes('<img '))
  const existing = await readFile(new URL('../stepwgn-rk-2009-vs-2012-face.html', import.meta.url), 'utf8')
  assert.ok(existing.includes(`${phase78Stepwgn2011HddSmartGuide.slug}.html`))
})
