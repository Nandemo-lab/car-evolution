import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy, comparisonQuery, parseComparisonQuery, phase3ExactSpecs, phase3MoreSpecs, phase3HistoricalSpecs, representativeSpecDetails, exactSpecs } from '../src/compare-selection.js'
import noah from '../src/cars/noah.js'
import sienta from '../src/cars/sienta.js'

test('manufacturer grade variants remain distinct and shareable', () => {
  const all = Object.values(phase3ExactSpecs).flat()
  assert.equal(all.length, 36)
  assert.equal(new Set(all.map(spec => spec.source)).size, all.length)
  const left = { car: { ...noah, slug: 'noah' }, generation: noah.generations[3], index: 3, specId: '2022-10141633' }
  const right = { car: { ...sienta, slug: 'sienta' }, generation: sienta.generations[2], index: 2, specId: '2022-10144747' }
  const parsed = parseComparisonQuery(comparisonQuery(left, right), [left.car, right.car])
  assert.deepEqual(parsed?.map(item => item.specId), [left.specId, right.specId])
  assert.equal(availableComparisonSpecs('noah', 3).find(spec => spec.id === left.specId)?.height, 1925)
  assert.equal(availableComparisonSpecs('sienta', 2).find(spec => spec.id === right.specId)?.seats, 7)
})

test('fuel economy differences require matching measurement cycles', () => {
  const wltcA = { fuelEconomy: { cycle: 'WLTC', kmPerL: 23.2 } }
  const wltcB = { fuelEconomy: { cycle: 'WLTC', kmPerL: 22.0 } }
  assert.deepEqual(comparableFuelEconomy(wltcA, wltcB), { cycle: 'WLTC', difference: 1.2 })
  assert.equal(comparableFuelEconomy(wltcA, { fuelEconomy: { cycle: 'JC08', kmPerL: 32 } }), null)
  assert.equal(comparableFuelEconomy(wltcA, {}), null)
  const oldNoah = phase3HistoricalSpecs['noah:2'][0]
  const newNoah = phase3ExactSpecs['noah:3'][0]
  assert.deepEqual(oldNoah.fuelEconomy, { cycle: 'JC08', kmPerL: 16 })
  assert.deepEqual(newNoah.fuelEconomy, { cycle: 'WLTC', kmPerL: 23 })
  assert.equal(comparableFuelEconomy(oldNoah, newNoah), null)
})

test('historical and current manufacturer catalog source records are individually unique', () => {
  const added = [phase3ExactSpecs, phase3MoreSpecs, phase3HistoricalSpecs].flatMap(group => Object.values(group).flat())
  assert.equal(added.length, 103)
  assert.equal(new Set(added.map(spec => spec.source)).size, added.length)
  assert.ok(added.every(spec => spec.fuelEconomy?.cycle === 'WLTC' || spec.fuelEconomy?.cycle === 'JC08'))
  assert.equal(phase3MoreSpecs['alphard:3'][0].code, '3BA-AGH45W')
  assert.equal(phase3HistoricalSpecs['corolla-cross:0'].at(-1).code, '4BA-MXGA10')
})

test('existing representative catalog grades gain verified weight and drivetrain without increasing the record count', () => {
  assert.deepEqual(Object.keys(representativeSpecDetails).sort(), Object.keys(exactSpecs).sort())
  assert.equal(Object.values(representativeSpecDetails).filter(extra => extra.fuelEconomy).length, 26)
  for (const key of Object.keys(exactSpecs)) {
    const [slug, index] = key.split(':')
    const representative = availableComparisonSpecs(slug, Number(index))[0]
    assert.equal(representative.id, 'representative')
    assert.equal(representative.weight, representativeSpecDetails[key].weight)
    assert.equal(representative.drive, representativeSpecDetails[key].drive)
    assert.ok(representative.source.startsWith('https://toyota.jp/ucar/catalog/'))
  }
  assert.deepEqual(availableComparisonSpecs('prius', 2)[0].fuelEconomy, { cycle: 'JC08', kmPerL: 30.4 })
  assert.deepEqual(availableComparisonSpecs('prius', 4)[0].fuelEconomy, { cycle: 'WLTC', kmPerL: 28.6 })
})
