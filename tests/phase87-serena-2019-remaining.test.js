import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2019 C27 official table completes distinct factory columns and directs used-car inspection', async () => {
  const all = availableComparisonSpecs('serena', 4)
  const added = all.filter(row => row.id.startsWith('nissan-201908-serena-c27-remaining-'))
  assert.equal(added.length, 5)
  assert.equal(all.filter(row => row.grade.startsWith('2019年8月')).length, 17)
  assert.deepEqual(added.map(row => [row.code, row.width, row.height, row.weight, row.seats, row.turningRadius, row.fuelEconomy.kmPerL]), [
    ['DAA-HC27', 1695, 1865, 1760, 7, 5.5, 26.2],
    ['DAA-HFC27', 1740, 1865, 1740, 7, 5.5, 26.2],
    ['DAA-GC27', 1695, 1865, 1690, 8, 5.5, 16.6],
    ['DAA-GFC27', 1740, 1865, 1710, 8, 5.7, 16.6],
    ['DAA-GNC27', 1695, 1875, 1770, 8, 5.5, 15.0],
  ])
  assert.ok(added.every(row => row.fuelEconomy.cycle === 'JC08' && row.source.includes('20190801')))
  assert.match(added[3].sourceCondition, /195\/60R16/)
  assert.match(added[0].sourceCondition, /16インチアルミ.*5.7m/)
  assert.equal(new Set(all.filter(row => row.grade.startsWith('2019年8月')).map(row => `${row.grade}/${row.code}/${row.drive}/${row.seats}`)).size, 17)

  const html = await readFile(new URL('../serena-c27-powertrain-used-check.html', import.meta.url), 'utf8')
  assert.match(html, /data-phase87-c27-2019-completion/)
  assert.match(html, /nissan-201908-serena-c27-remaining-epower-g-ff/)
  assert.match(html, /2019年JC08と2020年WLTCは同一測定条件の燃費差として扱いません/)
})
