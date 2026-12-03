import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import serena from '../src/cars/serena.js'

test('2021 Serena standard table keeps nine columns and updates XV fuel only for the sourced tire', async () => {
  const rows = availableComparisonSpecs('serena', 4)
  const added = rows.filter(row => row.id.startsWith('nissan-202111-serena-c27-standard-'))
  assert.deepEqual(added.map(row => [row.code, row.length, row.width, row.height, row.weight, row.seats, row.turningRadius, row.fuelEconomy.kmPerL]), [
    ['6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.5, 18.0],
    ['6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 17.2],
    ['5AA-GC27', 4685, 1695, 1865, 1680, 8, 5.5, 13.2],
    ['5AA-GFC27', 4770, 1740, 1865, 1720, 8, 5.7, 13.2],
    ['5AA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 11.8],
    ['5AA-GNC27', 4685, 1695, 1875, 1770, 8, 5.5, 11.8],
    ['5AA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 11.8],
  ])
  assert.ok(added.every(row => row.fuelEconomy.cycle === 'WLTC' && row.source.includes('20211124/serena_specsheet.pdf')))
  const standard = rows.filter(row => row.grade.startsWith('2021年11月') && row.source.includes('/20211124/serena_specsheet.pdf'))
  assert.equal(standard.length, 9)
  assert.equal(new Set(standard.map(row => `${row.code}/${row.grade}/${row.drive}/${row.seats}`)).size, 9)
  const xv = rows.find(row => row.id === 'nissan-c27-202111-epower-xv')
  assert.deepEqual([xv.turningRadius, xv.fuelEconomy], [5.5, { cycle: 'WLTC', kmPerL: 18 }])
  assert.match(xv.sourceCondition, /16インチ.*17.2km\/L/)

  const html = await readFile(new URL('../serena-c27-powertrain-used-check.html', import.meta.url), 'utf8')
  assert.doesNotMatch(html, /同一条件の公式燃費は当サイトの比較台帳で固定できていない|燃費は当比較台帳では未確認/)
  assert.match(html, /data-phase89-serena-2021-standard/)
  const url = html.match(/href="(\/choose-two-vehicles\.html\?left=serena%3A4&amp;leftGrade=nissan-202111-serena-c27-standard-epower-highway-v-ff[^\"]+)"/)?.[1]
  assert.ok(url)
  const selected = parseComparisonQuery(url.split('?')[1].replaceAll('&amp;', '&'), [{ ...serena, slug: 'serena' }])
  assert.deepEqual(selected?.map(item => item.specId), ['nissan-202111-serena-c27-standard-epower-highway-v-ff', 'nissan-202111-serena-c27-standard-highway-v-ff'])
  const renderer = await readFile(new URL('../scripts/enrich-phase13-fifth-guides.mjs', import.meta.url), 'utf8')
  assert.doesNotMatch(renderer, /燃費は当比較台帳では未確認/)
})
