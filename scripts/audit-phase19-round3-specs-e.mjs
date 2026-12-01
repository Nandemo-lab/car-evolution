import assert from 'node:assert/strict'
import { phase19Round3SpecsE } from '../src/phase19-round3-specs-e.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const signatures = new Set()
const rows = Object.entries(phase19Round3SpecsE).flatMap(([key, list]) => list.map(row => ({ key, row })))
for (const { key, row } of rows) {
  const [model, generation] = key.split(':')
  // The integrated catalog includes this tranche. Exclude its IDs, then
  // compare against all previously registered physical configurations.
  const ownIds = new Set(phase19Round3SpecsE[key].map(spec => spec.id))
  const existing = availableComparisonSpecs(model, Number(generation)).filter(spec => !ownIds.has(spec.id))
  const identity = r => [r.code, r.length, r.width, r.height, r.wheelbase,
    r.turningRadius, r.seats, r.weight, r.drive, r.powertrain,
    r.fuelEconomy?.cycle, r.fuelEconomy?.kmPerL].join('|')
  const signature = `${key}/${identity(row)}`
  assert(!signatures.has(signature), `duplicate new physical configuration ${row.id}`)
  signatures.add(signature)
  assert(!existing.some(spec => spec.id === row.id || identity(spec) === identity(row)), `duplicate existing configuration ${row.id}`)
  assert(row.grade.startsWith('20') && row.grade.includes('年') && row.grade.includes('月'), row.id)
  assert(/^(DBA|DAA|6BA)-[A-Z0-9]+$/.test(row.code), row.id)
  for (const source of [row.source]) {
    const url = new URL(source)
    assert.equal(url.hostname, 'www.honda.co.jp', row.id)
    assert.equal(url.protocol, 'https:', row.id)
  }
  assert(row.sourceColumn.includes(row.code) && row.sourceColumn.includes(row.drive), row.id)
  assert(row.sourceCondition.length > 30, row.id)
  for (const field of ['length', 'width', 'height', 'wheelbase', 'turningRadius', 'seats', 'weight']) {
    assert(Number.isFinite(row[field]) && row[field] > 0, `${field}: ${row.id}`)
  }
  if (!row.id.includes('modulox')) {
    assert(['JC08', '10・15', 'WLTC'].includes(row.fuelEconomy?.cycle) && row.fuelEconomy.kmPerL > 0, row.id)
  } else assert(!row.fuelEconomy, `unpublished Modulo X consumption: ${row.id}`)
}
assert.equal(rows.length, 29)
console.log(`Honda archive exact configurations: ${rows.length}; distinct from published rows`)
