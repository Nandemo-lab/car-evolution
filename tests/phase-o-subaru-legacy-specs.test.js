import assert from 'node:assert/strict'
import test from 'node:test'
import { phaseOSubaruLegacy2007To2008Specs } from '../src/phase-o-subaru-legacy-2007-08-specs.js'
import { phaseOSubaruLegacy2003To2004Specs } from '../src/phase-o-subaru-legacy-2003-04-specs.js'
import { phaseOSubaruLegacy2009To2012Specs } from '../src/phase-o-subaru-legacy-2009-12-specs.js'
import { phaseOSubaruLegacy2013To2014Specs } from '../src/phase-o-subaru-legacy-2013-14-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2007–08 LEGACY source pages are distinct verified grade records', () => {
  const rows = phaseOSubaruLegacy2007To2008Specs['legacy:3']
  assert.equal(rows.length, 89)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const id = row.source.match(/^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=(\d+)$/)?.[1]
    assert.ok(id && row.id.endsWith(id), row.id)
    assert.match(row.grade, /^200[78]年\d+月 (?:Touring Wagon|B4|Outback) /)
    assert.match(row.code, /^(?:ABA|CBA|DBA)-(?:BP5|BP9|BPE|BL5|BL9|BLE|BPH)$/)
    assert.ok(row.length > row.width && row.width > row.height && row.seats === 5)
    assert.equal(row.drive, '4WD')
    assert.ok(!('fuelEconomy' in row), 'historical fuel cycle must not be labeled WLTC')
  }
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(new Set(all.map(row => row.id)).size, all.length)
})

test('2013–14 fifth-generation records extend only individually sourced variants', () => {
  const rows = phaseOSubaruLegacy2013To2014Specs['legacy:4']
  assert.equal(rows.length, 32)
  const combined = [...phaseOSubaruLegacy2009To2012Specs['legacy:4'], ...rows]
  assert.equal(combined.length, 133)
  assert.equal(new Set(combined.map(row => row.id)).size, 133)
  assert.equal(new Set(combined.map(row => row.source)).size, 133)
  for (const row of rows) {
    assert.match(row.grade, /^201[34]年\d+月 (?:Touring Wagon|B4|Outback) /)
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.ok(!('fuelEconomy' in row))
  }
  const all = availableComparisonSpecs('legacy', 4)
  assert.equal(new Set(all.map(row => row.id)).size, all.length)
})

test('2009–12 fifth-generation records preserve each official grade and omit old-cycle fuel economy', () => {
  const rows = phaseOSubaruLegacy2009To2012Specs['legacy:4']
  assert.equal(rows.length, 101)
  assert.equal(new Set(rows.map(row => row.id)).size, 101)
  assert.equal(new Set(rows.map(row => row.source)).size, 101)
  for (const row of rows) {
    const id = row.source.match(/^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=(\d+)$/)?.[1]
    assert.ok(id && row.id.endsWith(id))
    assert.match(row.grade, /^20(?:09|1[012])年\d+月 (?:Touring Wagon|B4|Outback) /)
    assert.match(row.code, /^DBA-(?:BM9|BR9|BRF|BMM|BRM|BMG|BRG)$/)
    assert.equal(row.drive, '4WD')
    assert.ok(!('fuelEconomy' in row))
  }
  const all = availableComparisonSpecs('legacy', 4)
  assert.equal(new Set(all.map(row => row.id)).size, all.length)
})

test('2003–04 LEGACY adds only distinct grade sources with unmodified official type codes', () => {
  const rows = phaseOSubaruLegacy2003To2004Specs['legacy:3']
  assert.equal(rows.length, 67)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  for (const row of rows) {
    const id = row.source.match(/^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=(\d+)$/)?.[1]
    assert.ok(id && row.id.endsWith(id), row.id)
    assert.match(row.grade, /^200[34]年\d+月 (?:Touring Wagon|B4|Outback) /)
    assert.match(row.code, /^[A-Z0-9]+-[A-Z0-9]+$/)
    assert.equal(row.drive, '4WD')
    assert.ok(!('fuelEconomy' in row))
  }
  const combined = [...rows, ...phaseOSubaruLegacy2007To2008Specs['legacy:3']]
  assert.equal(combined.length, 156)
  assert.equal(new Set(combined.map(row => row.source)).size, 156)
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(new Set(all.map(row => row.id)).size, all.length)
})
