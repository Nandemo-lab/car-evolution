import test from 'node:test'
import assert from 'node:assert/strict'
import yaris from '../src/cars/yaris.js'
import crosstrek from '../src/cars/crosstrek.js'
import roox from '../src/cars/roox.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { findModels } from '../src/model-finder.js'

test('former model names do not select current generations or their grade rows', () => {
  const cases = [
    [yaris, 'yaris', ['ヴィッツ', 'ビッツ', 'VITZ'], row => row.index < 3],
    [crosstrek, 'crosstrek', ['SUBARU XV', 'XV'], row => row.index < 2],
    [roox, 'roox', ['デイズ ルークス'], row => row.index === 3],
  ]
  for (const [car, slug, names, expected] of cases) {
    const rows = verifiedVehicleRows([{ ...car, slug }])
    for (const name of names) {
      const matched = filterVerifiedVehicles(rows, { vehicleQuery: name })
      assert.ok(matched.length > 0 && matched.length < rows.length, `${slug}: ${name}`)
      assert.ok(matched.every(expected), `${slug}: ${name} must be limited to original generations`)
      const modelMatches = findModels([{ ...car, slug }], name)
      assert.ok(modelMatches.length > 0 && modelMatches.every(item =>
        rows.some(row => row.generation === item.generation && expected(row))), `${slug}: ${name} model finder`)
    }
  }
})

test('fullwidth former names and release-year bounds do not bring back current rows', () => {
  const vitz = verifiedVehicleRows([{ ...yaris, slug: 'yaris' }])
  assert.deepEqual(filterVerifiedVehicles(vitz, { vehicleQuery: 'ＶＩＴＺ', yearMin: '2020' }), [])
  assert.ok(filterVerifiedVehicles(vitz, { vehicleQuery: 'ヴィッツ', yearMax: '2019' }).every(row => row.index < 3))
  const xv = verifiedVehicleRows([{ ...crosstrek, slug: 'crosstrek' }])
  assert.deepEqual(filterVerifiedVehicles(xv, { vehicleQuery: 'ＳＵＢＡＲＵ　ＸＶ', yearMin: '2023' }), [])
  const dayz = verifiedVehicleRows([{ ...roox, slug: 'roox' }])
  assert.deepEqual(filterVerifiedVehicles(dayz, { vehicleQuery: 'デイズ　ルークス', yearMin: '2020' }), [])
})
