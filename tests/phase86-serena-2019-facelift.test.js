import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2019 Serena facelift columns keep grade, drive, tire and JC08 separate from 2020 WLTC', async () => {
  const all = availableComparisonSpecs('serena', 4)
  const added = all.filter(row => row.id.startsWith('nissan-201908-serena-c27-facelift-'))
  assert.equal(added.length, 6)
  assert.deepEqual(added.map(row => [row.code, row.width, row.height, row.weight, row.seats, row.turningRadius, row.fuelEconomy.kmPerL]), [
    ['DAA-HC27', 1695, 1865, 1760, 7, 5.5, 26.2],
    ['DAA-HFC27', 1740, 1865, 1760, 7, 5.5, 26.2],
    ['DAA-GC27', 1695, 1865, 1680, 8, 5.5, 16.6],
    ['DAA-GFC27', 1740, 1865, 1670, 8, 5.5, 16.6],
    ['DAA-GNC27', 1695, 1875, 1780, 8, 5.5, 15.0],
    ['DAA-GFNC27', 1740, 1875, 1760, 8, 5.5, 15.8],
  ])
  assert.ok(added.every(row => row.fuelEconomy.cycle === 'JC08' && row.source.includes('20190801') && row.sourceCondition.includes('195/65R15')))
  assert.equal(new Set(added.map(row => `${row.grade}/${row.code}/${row.drive}/${row.seats}`)).size, 6)
  assert.equal(all.filter(row => row.grade.includes('2019年8月')).length, 12)
  assert.match(added[0].sourceCondition, /16インチアルミ.*5.7m/)

  const article = await readFile(new URL('../src/serena-c27-zenki-kouki.js', import.meta.url), 'utf8')
  assert.match(article, /2019年JC08との数値差をそのまま改善・悪化率に使えません/)
  assert.match(article, /セーフティパックBの装着を現車で確かめます/)
  assert.match(article, /20200817\/serena_specsheet.pdf#page=3/)
})
