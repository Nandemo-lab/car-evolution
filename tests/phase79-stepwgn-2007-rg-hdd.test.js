import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase79HondaStepwgn2007RgHddSpecs } from '../src/phase79-honda-stepwgn-2007-rg-hdd-specs.js'
import { phase79Stepwgn2007RgHddGuide } from '../src/data/phase79-stepwgn-2007-rg-hdd-guide.js'

test('2007 RG grade corrections separate plain G from G L HDD navigation columns', async () => {
  const rows = phase79HondaStepwgn2007RgHddSpecs['stepwgn:2']
  const all = availableComparisonSpecs('stepwgn', 2)
  const plain = ['honda-200711-stepwgn-g-ff', 'honda-200711-stepwgn-g-4wd'].map(id => all.find(row => row.id === id))
  assert.deepEqual(plain.map(row => row.weight), [1530, 1610])
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]),
    [['DBA-RG1', 1540, 1770, 12.6], ['DBA-RG2', 1620, 1785, 11.6]])
  assert.ok(rows.every(row => row.seats === 8 && row.sourceCondition.includes('キャプテンシート')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)

  const html = await readFile(new URL(`../${phase79Stepwgn2007RgHddGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('157,500円') && html.includes('キャプテンシート') && html.includes('1785mm'))
  assert.ok(html.includes(rows[0].id) && !html.includes('<img '))
  const existing = await readFile(new URL('../stepwgn-rg-2005-vs-2007-spada.html', import.meta.url), 'utf8')
  assert.ok(existing.includes(`${phase79Stepwgn2007RgHddGuide.slug}.html`))
})
