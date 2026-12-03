import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2021 XV Aero has its own length, width, seats and tyre-locked figures', async () => {
  const rows = availableComparisonSpecs('serena', 4)
  const aero = rows.filter(row => row.id.startsWith('nissan-202111-serena-c27-xv-aero-'))
  assert.equal(aero.length, 3)
  const [epower, gasFf, gas4wd] = ['epower-ff', 'gas-ff', 'gas-4wd'].map(id => aero.find(row => row.id.endsWith(id)))
  assert.ok(epower && gasFf && gas4wd)
  assert.deepEqual(aero.map(row => [row.length, row.width]), [[4745, 1740], [4745, 1740], [4745, 1740]])
  assert.deepEqual([epower.code, gasFf.code, gas4wd.code], ['6AA-HFC27', '5AA-GFC27', '5AA-GFNC27'])
  assert.deepEqual([epower.weight, gasFf.weight, gas4wd.weight], [1770, 1710, 1790])
  assert.deepEqual([epower.seats, gasFf.seats, gas4wd.seats], [7, 8, 8])
  assert.deepEqual([epower.turningRadius, gasFf.turningRadius, gas4wd.turningRadius], [5.5, 5.7, 5.5])
  assert.deepEqual(aero.map(row => row.fuelEconomy), [
    { cycle: 'WLTC', kmPerL: 18.0 }, { cycle: 'WLTC', kmPerL: 13.2 }, { cycle: 'WLTC', kmPerL: 11.8 },
  ])
  assert.match(epower.sourceCondition, /16インチ.*17.2km\/L/)
  const normal = rows.find(row => row.id === 'nissan-c27-202111-epower-xv')
  assert.ok(normal)
  assert.deepEqual([normal.length, normal.width], [4685, 1695])
  const guide = await readFile(new URL('../serena-c27-2021-xv-aero-width-tire-parking.html', import.meta.url), 'utf8')
  assert.ok(guide.includes(epower.source))
  assert.match(guide, /全長60mm・全幅45mm/)
  const prior = await readFile(new URL('../serena-c27-standard-vs-highwaystar.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/serena-c27-2021-xv-aero-width-tire-parking.html'))
})
