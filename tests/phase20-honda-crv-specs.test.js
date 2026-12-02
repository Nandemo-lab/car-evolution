import test from 'node:test'
import assert from 'node:assert/strict'
import crv from '../src/cars/cr-v.js'
import insight from '../src/cars/insight.js'
import { phase20HondaCrvSpecs } from '../src/phase20-honda-crv-specs.js'
import { phase20HondaInsightSpecs } from '../src/phase20-honda-insight-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 standard RS AWD remains distinct from FF and BLACK EDITION', () => {
  const [awd] = phase20HondaCrvSpecs['cr-v:5']
  assert.deepEqual(validateExactSpec(awd, crv.generations[5], 'cr-v:5:rs-awd'), [])
  const specs = availableComparisonSpecs('cr-v', 5)
  assert.equal(specs.filter(candidate => candidate.id === awd.id).length, 1)
  const ff = specs.find(candidate => candidate.code === '6AA-RS5')
  const black = specs.find(candidate => candidate.grade.includes('BLACK EDITION'))
  assert.deepEqual([awd.height, awd.weight, awd.fuelEconomy], [1680, 1800, { cycle: 'WLTC', kmPerL: 18.0 }])
  assert.equal(black.code, awd.code)
  assert.equal(black.weight - awd.weight, 30)
  assert.equal(black.height - awd.height, 10)
  assert.equal(comparableFuelEconomy(awd, ff).cycle, 'WLTC')
  assert.match(awd.source, /^https:\/\/www\.honda\.co\.jp\/CR-V\/common\/pdf\//)
})

test('2020 INSIGHT EX BLACK STYLE has distinct 18-inch turn and WLTC result', () => {
  const [row] = phase20HondaInsightSpecs['insight:2']
  assert.deepEqual(validateExactSpec(row, insight.generations[2], 'insight:2:black-style'), [])
  const specs = availableComparisonSpecs('insight', 2)
  const ex2018 = specs.find(candidate => candidate.grade.startsWith('2018年12月 EX '))
  assert.equal(specs.filter(candidate => candidate.id === row.id).length, 1)
  assert.deepEqual([row.weight, row.turningRadius, row.fuelEconomy], [1400, 5.5, { cycle: 'WLTC', kmPerL: 24.4 }])
  assert.notEqual(row.weight, ex2018.weight)
  assert.notEqual(row.fuelEconomy.kmPerL, ex2018.fuelEconomy.kmPerL)
})
