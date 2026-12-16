import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQToyota80AeroSpecs } from '../src/phase-q-toyota-80-aero-specs.js'
import { phaseQToyota80SpecialSpecs } from '../src/phase-q-toyota-80-special-specs.js'

test('launch aero and 2016 hybrid aero are new exact source rows', () => {
  const rows = Object.values(phaseQToyota80AeroSpecs).flat()
  const special = Object.values(phaseQToyota80SpecialSpecs).flat()
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const [key, added] of Object.entries(phaseQToyota80AeroSpecs)) {
    const [slug, index] = key.split(':')
    const previous = availableComparisonSpecs(slug, Number(index))
    for (const row of added) {
      const matches = [...previous, ...special].filter(existing => existing.source === row.source)
      assert.ok(matches.length <= 1)
      assert.ok(matches.every(existing => existing.id === row.id))
      assert.ok(previous.filter(existing => existing.id === row.id).length <= 1)
      assert.ok(row.source.includes(`/car-${slug.toUpperCase()}/`))
      assert.ok(row.grade.includes(`${row.seats}人乗り`))
    }
  }
})

test('2014 aero gasoline and 2016 hybrid keep distinct type and economy conditions', () => {
  const rows = Object.values(phaseQToyota80AeroSpecs).flat()
  const gas = rows.filter(row => row.grade.includes('2014年'))
  const hybrid = rows.filter(row => row.grade.includes('2016年'))
  assert.equal(gas.length, 4)
  assert.equal(hybrid.length, 2)
  assert.ok(gas.every(row => row.code.startsWith('DBA-ZRR') && row.powertrain.includes('3ZR-FAE')))
  assert.ok(hybrid.every(row => row.code === 'DAA-ZWR80W' && row.seats === 7 && row.powertrain.includes('2ZR-FXE')))
  assert.ok(hybrid.every(row => row.releaseSource.endsWith('/21813373.html')))
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'JC08' && row.sourceCondition.includes('WLTC')))
})
