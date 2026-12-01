import assert from 'node:assert/strict'
import { phase19Round3SpecsC } from '../src/phase19-round3-specs-c.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const entries = Object.entries(phase19Round3SpecsC).flatMap(([key, rows]) => rows.map(row => ({ key, row })))
const official = /^(?:www\.suzuki\.co\.jp|(?:u-catch|www)\.daihatsu\.co\.jp)$/
const identities = new Set()
const allIds = new Set()

for (const { key, row } of entries) {
  const [slug, generation] = key.split(':')
  // Once this tranche is registered, the shared catalog includes its own
  // rows. Compare against all other tranches, not against these same IDs.
  const trancheIds = new Set(phase19Round3SpecsC[key].map(spec => spec.id))
  const old = availableComparisonSpecs(slug, Number(generation)).filter(spec => !trancheIds.has(spec.id))
  const id = `${key}/${row.id}`
  assert(!allIds.has(id), `duplicate ID: ${id}`)
  allIds.add(id)
  assert(!old.some(spec => spec.id === row.id), `existing ID: ${id}`)
  assert(/^\d{4}年\d{1,2}月 /.test(row.grade), `month absent: ${id}`)
  assert(/^[A-Z0-9]+-[A-Z0-9]+$/.test(row.code), `type code absent: ${id}`)
  const column = row.sourceTableColumn ?? row.sourceColumn
  assert(column?.includes(row.code), `source type mismatch: ${id}`)
  assert(column.includes(row.drive === 'FF' && row.sourceTableColumn ? '2WD' : row.drive), `source drive mismatch: ${id}`)
  assert(column.includes(row.grade.match(/^\d{4}年\d{1,2}月/)?.[0]) ||
    column.includes(row.grade.split(' ')[1].split('・')[0]) || (row.id.includes('nomade') && column.includes('FC')),
  `source grade identity absent: ${id}`)
  for (const source of [row.source, row.releaseSource, row.doorSource].filter(Boolean)) {
    const url = new URL(source)
    assert.equal(url.protocol, 'https:', `insecure source: ${id}`)
    assert(official.test(url.hostname), `non-manufacturer source: ${id}`)
  }
  for (const [field, minimum, maximum] of [
    ['length', 2500, 6000], ['width', 1200, 2300], ['height', 1000, 2600],
    ['wheelbase', 1800, 4000], ['turningRadius', 3, 9], ['seats', 2, 11], ['weight', 500, 3500],
  ]) assert(Number.isFinite(row[field]) && row[field] >= minimum && row[field] <= maximum, `${field} invalid: ${id}`)
  assert(['FF', '4WD'].includes(row.drive), `drive unsupported: ${id}`)
  assert(row.fuelEconomy && ['WLTC', 'JC08', '10・15'].includes(row.fuelEconomy.cycle) &&
    row.fuelEconomy.kmPerL > 0, `test cycle absent: ${id}`)
  if (row.slidingDoors) assert(row.doorSource, `door evidence absent: ${id}`)

  // Grade names alone never make a new comparison configuration. Reject a
  // pre-existing record with identical physical, drivetrain and fuel fields.
  const numeric = r => [r.code, r.length, r.width, r.height, r.wheelbase,
    r.turningRadius, r.seats, r.weight, r.drive, r.powertrain,
    r.fuelEconomy?.cycle, r.fuelEconomy?.kmPerL].join('|')
  assert(!old.some(spec => numeric(spec) === numeric(row)), `identical existing configuration: ${id}`)
  const signature = `${key}/${numeric(row)}`
  assert(!identities.has(signature), `identical new configuration: ${id}`)
  identities.add(signature)
}

assert.equal(entries.length, 28)
console.log(`Phase19 round3 Suzuki/Daihatsu specifications: ${entries.length} exact distinct manufacturer rows, no duplicates`)
