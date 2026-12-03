import test from 'node:test'
import assert from 'node:assert/strict'
import roomy from '../src/cars/roomy.js'
import crv from '../src/cars/cr-v.js'
import move from '../src/cars/move.js'
import aqua from '../src/cars/aqua.js'
import nOne from '../src/cars/n-one.js'
import hustler from '../src/cars/hustler.js'
import cx5 from '../src/cars/cx-5.js'
import rav4 from '../src/cars/rav4.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'

test('a chassis alias selects the individual type-code rows, not all drives in its generation', () => {
  const cases = [
    [roomy, 'roomy', 'M900A'], [crv, 'cr-v', 'RS5'], [move, 'move', 'LA850S'],
    [aqua, 'aqua', 'MXPK10'], [nOne, 'n-one', 'JG1'], [hustler, 'hustler', 'MR31S'],
  ]
  for (const [car, slug, code] of cases) {
    const rows = verifiedVehicleRows([{ ...car, slug }])
    const matched = filterVerifiedVehicles(rows, { vehicleQuery: code })
    assert.ok(matched.length > 0 && matched.length < rows.length, `${slug}: ${code}`)
    assert.ok(matched.every(row => row.spec.code.includes(code)), `${slug}: ${code} mixed another drive`)
  }
})

test('fullwidth type codes remain exact while numeric model names still search the whole model', () => {
  const roomyRows = verifiedVehicleRows([{ ...roomy, slug: 'roomy' }])
  assert.ok(filterVerifiedVehicles(roomyRows, { vehicleQuery: 'ＲＯＯＭＹ　Ｍ９００Ａ' })
    .every(row => row.spec.code.includes('M900A')))
  for (const [car, slug, name] of [[cx5, 'cx-5', 'CX5'], [rav4, 'rav4', 'RAV4']]) {
    const rows = verifiedVehicleRows([{ ...car, slug }])
    assert.equal(filterVerifiedVehicles(rows, { vehicleQuery: name }).length, rows.length, `${slug}: model name`)
  }
})
