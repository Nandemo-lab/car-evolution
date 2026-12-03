import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('July 2022 Kicks X adds distinct second-generation motor and e-POWER 4WD', async () => {
  const rows = availableComparisonSpecs('kicks', 0)
  const x = rows.find(row => row.id === 'nissan-202207-kicks-p15-x-2wd')
  const four = rows.find(row => row.id === 'nissan-202207-kicks-p15-x-4wd')
  assert.ok(x && four)
  assert.deepEqual([x.code, x.weight, x.fuelEconomy.kmPerL, x.drive], ['6AA-RP15', 1360, 23, 'FF'])
  assert.deepEqual([four.code, four.weight, four.fuelEconomy.kmPerL, four.drive], ['6AA-SNP15', 1480, 19.2, '4WD'])
  assert.ok([x, four].every(row => row.length === 4290 && row.width === 1760 && row.height === 1605 && row.turningRadius === 5.1 && row.fuelEconomy.cycle === 'WLTC'))
  assert.ok(four.powertrain.includes('MM48') && !x.powertrain.includes('MM48'))
  assert.ok(x.source.includes('20220719/kicks_specsheet.pdf#page=2'))
  const cargo = await readFile(new URL('../kicks-p15-2022-2wd-four-cargo-fuel.html', import.meta.url), 'utf8')
  assert.ok(cargo.includes('nissan-202207-kicks-p15-x-2wd') && cargo.includes('nissan-202207-kicks-p15-x-4wd'))
  const motor = await readFile(new URL('../kicks-p15-2020-vs-2022-epower-motor-ff.html', import.meta.url), 'utf8')
  assert.ok(motor.includes('nissan-202006-kicks-p15-x-first-epower-ff') && motor.includes('nissan-202207-kicks-p15-x-2wd'))
})
