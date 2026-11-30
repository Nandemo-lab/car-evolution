import test from 'node:test'
import assert from 'node:assert/strict'
import { addCandidate, candidateShareQuery, selectCandidateKeys, specJourneyLinks } from '../src/vehicle-selection-journey.js'
import { annualFuelComparison } from '../src/vehicle-running-cost.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

const rows = ['voxy:3:representative', 'sienta:2:2022-hybrid-z-5-ff', 'noah:3:representative']
  .map(key => ({ key, car: { slug: key.split(':')[0], maker: 'トヨタ' }, index: Number(key.split(':')[1]),
    spec: { id: key.split(':')[2], seats: 7, drive: 'FF' } }))

test('candidate URL accepts only unique exact published grade keys, at most three', () => {
  assert.deepEqual(selectCandidateKeys(rows.map(row => row.key).join(','), rows), rows.map(row => row.key))
  for (const input of ['unknown', 'voxy:3:unknown', `${rows[0].key},${rows[0].key}`, `${rows.map(row => row.key).join(',')},extra`]) {
    assert.deepEqual(selectCandidateKeys(input, rows), [], input)
  }
  assert.deepEqual(addCandidate([rows[0].key], rows[1].key, rows), [rows[0].key, rows[1].key])
  assert.deepEqual(addCandidate(rows.map(row => row.key), 'unknown', rows), rows.map(row => row.key))
})

test('share URL contains only selected grades and known nonpersonal filters', () => {
  const query = candidateShareQuery([rows[0].key, rows[1].key], rows,
    { seats: '7', slidingDoors: true, query: 'private', lengthMax: '4700' }, '?left=voxy%3A3&right=sienta%3A2')
  const values = new URLSearchParams(query)
  assert.equal(values.get('candidates'), `${rows[0].key},${rows[1].key}`)
  assert.equal(values.get('left'), 'voxy:3')
  assert.equal(values.get('right'), 'sienta:2')
  assert.equal(values.get('seats'), '7')
  assert.equal(values.has('query'), false)
  const untrusted = new URLSearchParams(candidateShareQuery([rows[0].key], rows, {
    maker: 'email@example.com', drive: 'unknown', seats: '99', yearMin: '2020<script>',
    lengthMax: 'NaN', slidingDoors: '1', powertrain: 'private',
  }))
  for (const name of ['maker', 'drive', 'seats', 'yearMin', 'lengthMax', 'slidingDoors', 'powertrain']) {
    assert.equal(untrusted.has(name), false, name)
  }
  assert.equal(specJourneyLinks('unknown', rows), null)
  assert.equal(specJourneyLinks(rows[1].key, rows).parking, '/parking-clearance.html?spec=sienta%3A2%3A2022-hybrid-z-5-ff')
})

test('fuel cost keeps test cycle fixed and recovers only a positive premium with savings', () => {
  const params = { distanceKm: 12000, yenPerLitre: 180,
    leftEconomy: { cycle: 'WLTC', kmPerL: 24 }, rightEconomy: { cycle: 'WLTC', kmPerL: 16 },
    leftPriceYen: 2500000, rightPriceYen: 2200000 }
  const result = annualFuelComparison(params)
  assert.deepEqual([result.leftAnnualYen, result.rightAnnualYen, result.differenceYen], [90000, 135000, 45000])
  assert.equal(result.recoveryYears, 300000 / 45000)
  assert.equal(annualFuelComparison({ ...params, leftPriceYen: '', rightPriceYen: '' }).recoveryYears, null)
  assert.throws(() => annualFuelComparison({ ...params, rightEconomy: { cycle: 'JC08', kmPerL: 16 } }), /同一測定方式/)
  assert.throws(() => annualFuelComparison({ ...params, distanceKm: -2 }), /年間走行距離/)
  assert.throws(() => annualFuelComparison({ ...params, yenPerLitre: 0 }), /燃料単価/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000, rightPriceYen: -1 }), /購入総額/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000, rightPriceYen: '' }), /左右両方/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000.5, rightPriceYen: 2500000 }), /購入総額/)
  assert.equal(annualFuelComparison({ ...params, leftEconomy: { cycle: 'WLTC', kmPerL: 16 }, rightEconomy: { cycle: 'WLTC', kmPerL: 24 }, leftPriceYen: 2200000, rightPriceYen: 2500000 }).recoveryYears, 300000 / 45000)
})

test('running cost is unavailable for missing grade fuel values or mixed test cycles', () => {
  const baseline = { distanceKm: 12000, yenPerLitre: 180, leftPriceYen: '', rightPriceYen: '' }
  const noahCurrent = availableComparisonSpecs('noah', 3).find(row => row.id === '2022-10141632')
  const noahEarlier = availableComparisonSpecs('noah', 2).find(row => row.id === '2014-10090269')
  assert.equal(noahCurrent?.fuelEconomy?.cycle, 'WLTC')
  assert.equal(noahEarlier?.fuelEconomy?.cycle, 'JC08')
  assert.equal(comparableFuelEconomy(noahCurrent, noahEarlier), null)
  assert.throws(() => annualFuelComparison({ ...baseline, leftEconomy: noahCurrent.fuelEconomy, rightEconomy: noahEarlier.fuelEconomy }), /同一測定方式/)
  assert.throws(() => annualFuelComparison({ ...baseline, leftEconomy: noahCurrent.fuelEconomy, rightEconomy: undefined }), /同一測定方式/)
  assert.throws(() => annualFuelComparison({ ...baseline, leftEconomy: { cycle: 'WLTC', kmPerL: 0 }, rightEconomy: noahCurrent.fuelEconomy }), /同一測定方式/)
  assert.throws(() => annualFuelComparison({ ...baseline, leftEconomy: { cycle: 'NEDC', kmPerL: 22 }, rightEconomy: { cycle: 'NEDC', kmPerL: 21 } }), /同一測定方式/)
})

test('manufacturer matched grades support editable fuel assumptions without inventing purchase prices', () => {
  const x = availableComparisonSpecs('aqua', 1).find(row => row.id === '2021-10139542')
  const awd = availableComparisonSpecs('aqua', 1).find(row => row.id === '2021-10139546')
  assert.match(x.source, /^https:\/\/toyota\.jp\/ucar\/catalog\//)
  assert.match(awd.source, /^https:\/\/toyota\.jp\/ucar\/catalog\//)
  const shortDistance = annualFuelComparison({ distanceKm: 5000, yenPerLitre: 170, leftEconomy: x.fuelEconomy, rightEconomy: awd.fuelEconomy })
  const longDistance = annualFuelComparison({ distanceKm: 15000, yenPerLitre: 170, leftEconomy: x.fuelEconomy, rightEconomy: awd.fuelEconomy })
  assert.equal(shortDistance.cycle, 'WLTC')
  assert.equal(shortDistance.recoveryYears, null)
  assert.ok(longDistance.differenceYen > shortDistance.differenceYen * 2)
  const noRecovery = annualFuelComparison({ distanceKm: 15000, yenPerLitre: 170, leftEconomy: x.fuelEconomy, rightEconomy: awd.fuelEconomy, leftPriceYen: 2000000, rightPriceYen: 2300000 })
  assert.equal(noRecovery.recoveryYears, null, 'a lower price and lower fuel cost has no purchase premium to recover')
})
