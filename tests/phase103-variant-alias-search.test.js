import test from 'node:test'
import assert from 'node:assert/strict'
import jimny from '../src/cars/jimny.js'
import legacy from '../src/cars/legacy.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { findModels } from '../src/model-finder.js'
import kicks from '../src/cars/kicks.js'
import roox from '../src/cars/roox.js'

test('body variant aliases are backed by a published grade or generation rather than the whole family', () => {
  const cases = [
    [jimny, 'jimny', ['NOMADE', 'ジムニーノマド'], /ジムニーノマド/, 1],
    [jimny, 'jimny', ['SIERRA', 'ジムニーシエラ'], /ジムニーシエラ/, 0],
    [legacy, 'legacy', ['Outback', 'アウトバック'], /Outback|アウトバック/i, null],
    [legacy, 'legacy', ['Touring Wagon', 'ツーリングワゴン'], /Touring Wagon/i, null],
  ]
  for (const [car, slug, queries, evidence, generation] of cases) {
    const rows = verifiedVehicleRows([{ ...car, slug }])
    for (const query of queries) {
      const matches = filterVerifiedVehicles(rows, { vehicleQuery: query })
      assert.ok(matches.length > 0 && matches.length < rows.length, `${slug}: ${query}`)
      assert.ok(matches.every(item => generation === null ? evidence.test(item.spec.grade) : item.index === generation), `${slug}: ${query}`)
      if (generation !== null) assert.equal(matches.length, rows.filter(item => item.index === generation).length, `${slug}: ${query} covers that body`)
      const models = findModels([{ ...car, slug }], `${car.vehicleName.split(' ')[0]} ${query}`)
      assert.ok(models.length > 0, `${slug}: ${query} model finder`)
      assert.ok(models.every(item => verifiedVehicleRows([{ ...car, slug }]).some(row =>
        row.generation === item.generation && (generation === null ? evidence.test(row.spec.grade) : row.index === generation))), `${slug}: ${query} generation`)
    }
  }
})

test('fullwidth spaces and year boundaries keep a verified variant tied to its published rows', () => {
  const jimnyRows = verifiedVehicleRows([{ ...jimny, slug: 'jimny' }])
  const nomade = filterVerifiedVehicles(jimnyRows, { vehicleQuery: 'ＪＩＭＮＹ　ＮＯＭＡＤＥ', yearMin: '2025' })
  assert.ok(nomade.length > 0 && nomade.every(row => row.index === 1 && row.year >= 2025))
  assert.deepEqual(filterVerifiedVehicles(jimnyRows, { vehicleQuery: 'ジムニー　ノマド', yearMax: '2024' }), [])
  const legacyRows = verifiedVehicleRows([{ ...legacy, slug: 'legacy' }])
  assert.deepEqual(filterVerifiedVehicles(legacyRows, { vehicleQuery: 'レガシィ　アウトバック', yearMax: '1992' }), [])
  const kicksRows = verifiedVehicleRows([{ ...kicks, slug: 'kicks' }])
  assert.deepEqual(filterVerifiedVehicles(kicksRows, { vehicleQuery: 'ＫＩＣＫＳ　Ｐ１６', yearMax: '2025' }), [])
  assert.ok(filterVerifiedVehicles(kicksRows, { vehicleQuery: 'ＫＩＣＫＳ　Ｐ１６', yearMin: '2026' }).every(row => row.index === 1))
  const rooxRows = verifiedVehicleRows([{ ...roox, slug: 'roox' }])
  assert.ok(filterVerifiedVehicles(rooxRows, { vehicleQuery: 'ＲＯＯＸ　ＢＢ１Ａ' }).every(row => row.spec.code.includes('BB1A')))
})
