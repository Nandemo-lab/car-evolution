import test from 'node:test'
import assert from 'node:assert/strict'
import voxy from '../src/cars/voxy.js'
import sienta from '../src/cars/sienta.js'
import { filterVerifiedVehicles, verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const rows = verifiedVehicleRows([{ ...voxy, slug: 'voxy' }])

test('slash-separated type codes find either verified grade without borrowing the sibling code', () => {
  const matched = filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー ZRR80W/ZRR85W', yearMin: '2014', yearMax: '2014' })
  assert.ok(matched.length >= 2)
  assert.deepEqual(new Set(matched.map(row => row.spec.code.split('-').at(-1))),
    new Set(['ZRR80W', 'ZRR85W']))
  assert.ok(matched.every(row => row.year === 2014 && row.index === 2))
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー ZRR80W / ZRR85W', yearMin: '2014', yearMax: '2014' })
    .map(row => row.key), matched.map(row => row.key))
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー DBA-ZRR80W/DBA-ZRR85W', yearMin: '2014', yearMax: '2014' })
    .map(row => row.key), matched.filter(row => row.spec.code.startsWith('DBA-')).map(row => row.key))
})

test('a nonexistent slash alternative cannot broaden type-code search', () => {
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー ZRR80W/ZZZ999W' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー DBA-ZRR80W/DBA-ZZZ999W' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー ZRR80W/ZRR85W', yearMin: '2022' }), [])
  assert.ok(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー ZRR80W', yearMin: '2014' }).length > 0)
  const unrelated = [...rows, ...verifiedVehicleRows([{ ...sienta, slug: 'sienta' }])]
  assert.deepEqual(filterVerifiedVehicles(unrelated, { vehicleQuery: 'ヴォクシー ZRR80W/MXPC10G' }), [],
    'two codes from unrelated models are not a single alternative group')
})
