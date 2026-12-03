import test from 'node:test'
import assert from 'node:assert/strict'
import serena from '../src/cars/serena.js'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const rows = verifiedVehicleRows([{ ...serena, slug: 'serena' }])

test('発表年を記した2021年アーバンクロムを2020年仕様へ混ぜない', () => {
  for (const code of ['6AA-HFC27', '5AA-GFC27']) {
    for (const queryYear of ['2020', '2020年式']) {
      const prior = filterVerifiedVehicles(rows, { vehicleQuery: `SERENA ${queryYear} ${code}`, drive: 'FF' })
      assert.ok(prior.every(row => !row.spec.grade.includes('アーバンクロム')), `${queryYear} ${code}`)
    }
    const matching = filterVerifiedVehicles(rows, { vehicleQuery: `SERENA 2021 ${code}`, drive: 'FF' })
    assert.ok(matching.some(row => row.spec.grade.includes('アーバンクロム')), code)
  }
})

test('異なる駆動と存在しない型式は年度を変えても候補に混ぜない', () => {
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'SERENA 2021 6AA-HFC27', drive: '4WD' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'SERENA 2021 6AA-HFC27XYZ', drive: 'FF' }), [])
})
