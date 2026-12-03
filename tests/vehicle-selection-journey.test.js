import test from 'node:test'
import assert from 'node:assert/strict'
import { addCandidate, alignSharedComparisonKeys, candidateShareQuery, comparisonChecklistLinks, resolvedComparisonKeys, selectCandidateKeys, shortlistFilterStatus, specJourneyLinks, sameTabJourneyReturn, verifiedResultPage } from '../src/vehicle-selection-journey.js'

test('large verified searches expose every exact grade through bounded pages', () => {
  const matches = Array.from({ length: 97 }, (_, index) => ({ key: `noah:3:grade-${index}` }))
  assert.deepEqual([verifiedResultPage(matches).visible.length, verifiedResultPage(matches).remaining], [40, 57])
  assert.deepEqual([verifiedResultPage(matches, 40).nextCount, verifiedResultPage(matches, 80).remaining], [80, 17])
  assert.deepEqual([verifiedResultPage(matches, 80).nextCount, verifiedResultPage(matches, 120).remaining], [97, 0])
  assert.equal(verifiedResultPage(matches, -1).visible.length, 40)
})
import { annualFuelComparison, fuelCostEligibility } from '../src/vehicle-running-cost.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

const rows = ['voxy:3:representative', 'sienta:2:2022-hybrid-z-5-ff', 'noah:3:representative']
  .map(key => ({ key, car: { slug: key.split(':')[0] }, index: Number(key.split(':')[1]), spec: { id: key.split(':')[2] } }))

test('comparison handoff keeps each verified grade on its own inspection checklist', () => {
  assert.deepEqual(comparisonChecklistLinks([rows[0].key, rows[1].key], rows), [
    { side: '左', href: `/used-car-condition-checklist.html?spec=${encodeURIComponent(rows[0].key)}` },
    { side: '右', href: `/used-car-condition-checklist.html?spec=${encodeURIComponent(rows[1].key)}` },
  ])
  assert.deepEqual(comparisonChecklistLinks(['forged:0:grade', rows[1].key], rows), [
    { side: '右', href: `/used-car-condition-checklist.html?spec=${encodeURIComponent(rows[1].key)}` },
  ])
  assert.deepEqual(comparisonChecklistLinks([rows[0].key], rows), [])
})

test('candidate URL accepts only unique exact published grade keys, at most three', () => {
  assert.deepEqual(selectCandidateKeys(rows.map(row => row.key).join(','), rows), rows.map(row => row.key))
  for (const input of ['unknown', 'voxy:3:unknown', `${rows[0].key},${rows[0].key}`, `${rows.map(row => row.key).join(',')},extra`]) {
    assert.deepEqual(selectCandidateKeys(input, rows), [], input)
  }
  assert.deepEqual(addCandidate([rows[0].key], rows[1].key, rows), [rows[0].key, rows[1].key])
  assert.deepEqual(addCandidate(rows.map(row => row.key), 'unknown', rows), rows.map(row => row.key))
})

test('a valid comparison cannot be paired with an unrelated shared shortlist', () => {
  assert.deepEqual(alignSharedComparisonKeys([rows[2].key], [rows[0].key, rows[1].key], rows),
    { keys: [rows[0].key, rows[1].key, rows[2].key], changed: true })
  assert.deepEqual(alignSharedComparisonKeys([rows[1].key, rows[0].key], [rows[0].key, rows[1].key], rows),
    { keys: [rows[1].key, rows[0].key], changed: false })
  assert.deepEqual(alignSharedComparisonKeys([rows[2].key, rows[0].key, rows[1].key], [rows[0].key, rows[1].key], rows),
    { keys: [rows[0].key, rows[1].key, rows[2].key], changed: true })
  assert.deepEqual(alignSharedComparisonKeys([], [rows[0].key, 'forged:0:grade'], rows),
    { keys: [], changed: false })
})

test('manually comparing two other verified grades replaces an old purchase shortlist pair', () => {
  const added = { key: 'prius:4:2023-z', car: { slug: 'prius' }, index: 4, spec: { id: '2023-z' } }
  const published = [...rows, added]
  const previous = [rows[0].key, rows[1].key]
  const compared = [rows[2], added]
  const keys = resolvedComparisonKeys(compared.map(item => ({ car: item.car, index: item.index })),
    compared.map(item => ({ slug: item.car.slug, spec: item.spec })), published)
  assert.deepEqual(keys, [rows[2].key, added.key])
  const aligned = alignSharedComparisonKeys(previous, keys, published)
  assert.deepEqual(aligned, { keys: [rows[2].key, added.key, rows[0].key], changed: true })
  assert.deepEqual(aligned.keys.slice(0, 2), keys, 'purchase steps use the pair just displayed')
  assert.deepEqual(previous, [rows[0].key, rows[1].key], 'saved snapshot is not modified')
})

test('share URL contains only selected grades and known nonpersonal filters', () => {
  const query = candidateShareQuery([rows[0].key, rows[1].key], rows,
    { seats: '7', slidingDoors: true, query: 'private', lengthMax: '4700' }, '?left=voxy%3A3&right=sienta%3A2&purchaseYen=3000000&candidates=unknown')
  const values = new URLSearchParams(query)
  assert.equal(values.get('candidates'), `${rows[0].key},${rows[1].key}`)
  assert.equal(values.get('left'), 'voxy:3')
  assert.equal(values.get('right'), 'sienta:2')
  assert.equal(values.get('seats'), '7')
  assert.equal(values.has('query'), false)
  assert.equal(values.has('purchaseYen'), false)
  assert.equal(specJourneyLinks('unknown', rows), null)
  assert.equal(specJourneyLinks(rows[1].key, rows).parking, '/parking-clearance.html?spec=sienta%3A2%3A2022-hybrid-z-5-ff')
})

test('a copied return URL for another shortlist cannot inherit this tab search', () => {
  const saved = [rows[0].key, rows[1].key]
  const returnUrl = new URLSearchParams({ candidates: saved.join(','), journey: 'return' })
  assert.equal(sameTabJourneyReturn(returnUrl.get('candidates'), rows, saved, returnUrl.get('journey')), true)
  const copied = new URLSearchParams({ candidates: [rows[2].key, rows[1].key].join(','), journey: 'return' })
  assert.equal(sameTabJourneyReturn(copied.get('candidates'), rows, saved, copied.get('journey')), false)
  assert.equal(sameTabJourneyReturn(saved.join(','), rows, [rows[1].key, rows[0].key], 'return'), false,
    'a reordered shared pair is also a different journey')
  assert.equal(sameTabJourneyReturn(saved.join(','), rows, saved, null), false)
  assert.equal(sameTabJourneyReturn(`${saved[0]},forged:0:grade`, rows, saved, 'return'), false)
  assert.equal(sameTabJourneyReturn(saved.join(','), rows, null, 'return'), false, 'new tabs do not recover old filters')
})

test('changing several filters flags stale shortlist grades while preserving exact keys', () => {
  const keys = rows.map(row => row.key)
  const narrow = [rows[1]]
  assert.deepEqual(shortlistFilterStatus(keys, rows, narrow),
    { total: 3, matching: 1, outside: [rows[0].key, rows[2].key] })
  assert.deepEqual(shortlistFilterStatus(keys, rows, rows), { total: 3, matching: 3, outside: [] })
  assert.deepEqual(shortlistFilterStatus(['unknown'], rows, rows), { total: 0, matching: 0, outside: [] })
})

test('a shared generation comparison without grade parameters still hands off its actual representative grades', () => {
  const selection = [rows[0], rows[2]].map(item => ({ car: item.car, index: item.index }))
  const compared = [rows[0], rows[2]].map(item => ({ slug: item.car.slug, spec: item.spec }))
  assert.deepEqual(resolvedComparisonKeys(selection, compared, rows), [rows[0].key, rows[2].key])
  assert.deepEqual(alignSharedComparisonKeys([rows[1].key], resolvedComparisonKeys(selection, compared, rows), rows),
    { keys: [rows[0].key, rows[2].key, rows[1].key], changed: true },
    'an old shortlist must follow the two published representatives actually shown on screen')
  assert.deepEqual(alignSharedComparisonKeys([rows[1].key],
    resolvedComparisonKeys(selection, [{ ...compared[0], spec: { id: 'unpublished' } }, compared[1]], rows), rows),
    { keys: [rows[1].key], changed: false }, 'an unavailable grade must not enter the shortlist')
  assert.deepEqual(resolvedComparisonKeys(selection, [{ ...compared[0], spec: { id: 'unpublished' } }, compared[1]], rows), ['', rows[2].key])
  assert.deepEqual(resolvedComparisonKeys(selection, [{ ...compared[0], slug: 'sienta' }, compared[1]], rows), ['', rows[2].key])
})

test('fuel cost keeps test cycle fixed and recovers only a positive premium with savings', () => {
  const params = { distanceKm: 12000, yenPerLitre: 180,
    leftEconomy: { cycle: 'WLTC', kmPerL: 24 }, rightEconomy: { cycle: 'WLTC', kmPerL: 16 },
    leftPriceYen: 2500000, rightPriceYen: 2200000 }
  const result = annualFuelComparison(params)
  assert.deepEqual([result.leftAnnualYen, result.rightAnnualYen, result.differenceYen], [90000, 135000, 45000])
  assert.equal(result.recoveryYears, 300000 / 45000)
  assert.equal(result.recoverySide, 'left', 'the dearer left car is the one recovering its premium')
  assert.equal(annualFuelComparison({ ...params, leftPriceYen: '', rightPriceYen: '' }).recoveryYears, null)
  assert.equal(annualFuelComparison({ ...params, leftPriceYen: '', rightPriceYen: '' }).recoverySide, null)
  assert.throws(() => annualFuelComparison({ ...params, rightEconomy: { cycle: 'JC08', kmPerL: 16 } }), /同一測定方式/)
  assert.throws(() => annualFuelComparison({ ...params, distanceKm: -2 }), /年間走行距離/)
  assert.throws(() => annualFuelComparison({ ...params, yenPerLitre: 0 }), /燃料単価/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000, rightPriceYen: -1 }), /購入総額/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000, rightPriceYen: '' }), /左右両方/)
  assert.throws(() => annualFuelComparison({ ...params, leftPriceYen: 2500000.5, rightPriceYen: 2500000 }), /購入総額/)
  const reverse = annualFuelComparison({ ...params, leftEconomy: { cycle: 'WLTC', kmPerL: 16 }, rightEconomy: { cycle: 'WLTC', kmPerL: 24 }, leftPriceYen: 2200000, rightPriceYen: 2500000 })
  assert.equal(reverse.recoveryYears, 300000 / 45000)
  assert.equal(reverse.recoverySide, 'right', 'the dearer right car is the one recovering its premium')
  assert.equal(annualFuelComparison({ ...params, leftPriceYen: 2200000, rightPriceYen: 2500000 }).recoverySide, null,
    'a cheaper car with lower fuel cost has no premium to recover')
})

test('fuel cost is offered only for comparable gasoline-priced catalog modes', () => {
  const modern = { powertrain: '1.8L ハイブリッド', fuelEconomy: { cycle: 'WLTC', kmPerL: 23 } }
  const older = { powertrain: '1.5L ガソリン', fuelEconomy: { cycle: '10・15', kmPerL: 18 } }
  assert.equal(fuelCostEligibility([modern, modern]), null)
  assert.match(fuelCostEligibility([modern, { ...modern, powertrain: undefined }]), /動力方式が確認できません/)
  assert.match(fuelCostEligibility([older, older]), /旧10・15/)
  assert.match(fuelCostEligibility([modern, { ...modern, fuelEconomy: { cycle: 'JC08', kmPerL: 24 } }]), /測定方式/)
  for (const powertrain of ['プラグインハイブリッド', 'ディーゼル', '電気自動車（BEV）']) {
    assert.match(fuelCostEligibility([modern, { ...modern, powertrain }]), /対象外/)
  }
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
