import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase80HondaStepwgn2007Spada24Specs } from '../src/phase80-honda-stepwgn-2007-spada24-specs.js'
import { phase80StepwgnSpada2007Guide } from '../src/data/phase80-stepwgn-spada-2007-24szi-guide.js'

test('2007 RG SPADA 24SZ and 24SZi keep four archive columns separate', async () => {
  const rows = phase80HondaStepwgn2007Spada24Specs['stepwgn:2']
  const all = availableComparisonSpecs('stepwgn', 2)
  assert.deepEqual(rows.map(row => [row.code, row.weight, row.height, row.fuelEconomy.kmPerL]), [
    ['DBA-RG3', 1590, 1770, 12.2], ['DBA-RG4', 1650, 1785, 11.2],
    ['DBA-RG3', 1600, 1770, 12.2], ['DBA-RG4', 1660, 1785, 11.2],
  ])
  assert.ok(rows.every(row => row.seats === 8 && row.sourceColumn.includes('205/60R16')))
  for (const row of rows) assert.equal(all.filter(item => item.id === row.id).length, 1)
  assert.ok(rows[0].powertrain.includes('CVT') && rows[1].powertrain.endsWith('5AT'))
  const html = await readFile(new URL(`../${phase80StepwgnSpada2007Guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('535,500円') && html.includes('CMBS') && html.includes('5AT'))
  assert.ok(html.includes(rows[2].id) && !html.includes('<img '))
  const prior = await readFile(new URL('../stepwgn-rg-2005-vs-2007-spada.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase80StepwgnSpada2007Guide.slug}.html`))
  assert.ok(prior.includes('スパーダの見た目に払う前に席を使う'))
})
