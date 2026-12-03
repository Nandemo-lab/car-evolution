import test from 'node:test'
import assert from 'node:assert/strict'
import { saveCandidateList, restoreCandidateList, restoreCandidateListStatus, clearSavedCandidates, exactComparisonKeys, routeCandidatesForSpec, readJourneyFilters, writeJourneyFilters, candidateShareQuery } from '../src/vehicle-selection-journey.js'
import { cleanPlanningState, updatePlanningState, readPlanningState, clearPlanningState, removePlanningValue, clearGradeFinanceForUnboundOffer, readJourneyCandidates, writeJourneyCandidates } from '../src/vehicle-planning-state.js'

const storage = () => {
  const data = new Map()
  return { setItem: (key, value) => data.set(key, value), getItem: key => data.get(key) ?? null,
    removeItem: key => data.delete(key), raw: data }
}
const rows = [{ key: 'noah:3:2022-10141632' }, { key: 'voxy:3:2022-10141626' }, { key: 'sienta:2:2022-10144761' }]
const replacement = 'freed:2:2024-air-ex-ff'

test('local candidate save is explicit, limited to three published grades and clearable', () => {
  const store = storage()
  assert.deepEqual(restoreCandidateList(rows, store), [])
  assert.equal(saveCandidateList([rows[0].key, rows[1].key], rows, store), true)
  assert.deepEqual(restoreCandidateList(rows, store), [rows[0].key, rows[1].key])
  assert.ok(!store.getItem('carvista.verified-candidates.v1').includes('price'))
  assert.equal(clearSavedCandidates(store), true)
  assert.deepEqual(restoreCandidateList(rows, store), [])
  assert.equal(saveCandidateList(['invented:0:grade'], rows, store), false)
})

test('deleting only the saved snapshot keeps the current shortlist through parking and back', () => {
  const local = storage()
  const session = storage()
  const keys = rows.slice(0, 2).map(row => row.key)
  assert.ok(saveCandidateList(keys, rows, local))
  assert.ok(writeJourneyCandidates(keys, rows, session))
  assert.ok(clearSavedCandidates(local))
  assert.deepEqual(restoreCandidateList(rows, local), [])
  assert.deepEqual(readJourneyCandidates(rows, session), keys)
  assert.deepEqual(routeCandidatesForSpec(keys[1], readJourneyCandidates(rows, session), rows), keys)
})

test('an explicitly saved shortlist can be restored after this tab removes every working candidate', () => {
  const local = storage()
  const session = storage()
  const keys = rows.slice(0, 2).map(row => row.key)
  assert.ok(saveCandidateList(keys, rows, local))
  assert.ok(writeJourneyCandidates([], rows, session))
  assert.deepEqual(readJourneyCandidates(rows, session), [], 'an intentionally empty working list suppresses automatic restore')
  const restored = restoreCandidateList(rows, local)
  assert.deepEqual(restored, keys)
  assert.ok(writeJourneyCandidates(restored, rows, session))
  assert.deepEqual(readJourneyCandidates(rows, session), keys)
  assert.deepEqual(routeCandidatesForSpec(keys[1], readJourneyCandidates(rows, session), rows), keys)
  assert.equal(local.getItem('carvista.buyer-planning.v1'), null, 'private planning values are never saved with candidates')
  assert.ok(clearSavedCandidates(local))
  assert.deepEqual(restoreCandidateList(rows, local), [])
  assert.deepEqual(readJourneyCandidates(rows, session), keys, 'an unavailable snapshot cannot replace current candidates')
})

test('same-tab filter choices survive tool navigation without entering the shared URL or local save', () => {
  const store = storage()
  const choices = { vehicleQuery: 'ノア ZWR90W', seats: '7', yearMin: '2022', yearMax: '2024', heightMax: '1900', slidingDoors: true,
    purchaseYen: '3000000' }
  assert.equal(writeJourneyFilters(choices, store), true)
  assert.deepEqual(readJourneyFilters(store), { vehicleQuery: 'ノア ZWR90W', seats: '7', yearMin: '2022', yearMax: '2024', heightMax: '1900', slidingDoors: true })
  assert.equal(store.getItem('carvista.verified-candidates.v1'), null)
  const shared = candidateShareQuery([rows[0].key], rows, choices)
  assert.ok(!shared.includes('vehicleQuery') && !shared.includes('purchaseYen'))
  assert.equal(new URLSearchParams(shared).get('seats'), '7')
  assert.equal(new URLSearchParams(shared).get('yearMax'), '2024')
  store.setItem('carvista.vehicle-filters.v1', '{invalid')
  assert.deepEqual(readJourneyFilters(store), {})
})

test('saved candidate data cannot load unknown, duplicate or excessive grade keys', () => {
  const store = storage()
  for (const keys of [[rows[0].key, rows[0].key], [...rows.map(row => row.key), rows[0].key], ['noah:3:invented']]) {
    store.setItem('carvista.verified-candidates.v1', JSON.stringify({ version: 1, keys }))
    assert.deepEqual(restoreCandidateList(rows, store), [])
  }
})

test('a withdrawn grade drops out of saved choices without losing the remaining exact published grades', () => {
  const store = storage()
  const before = rows.map(row => row.key)
  assert.ok(saveCandidateList(before, rows, store))
  assert.ok(writeJourneyCandidates(before, rows, store))
  const after = rows.filter(row => row.key !== rows[1].key)
  assert.deepEqual(restoreCandidateList(after, store), [rows[0].key, rows[2].key])
  assert.deepEqual(restoreCandidateListStatus(after, store), { keys: [rows[0].key, rows[2].key], removed: 1 })
  assert.deepEqual(restoreCandidateListStatus([], store), { keys: [], removed: 3 })
  assert.deepEqual(restoreCandidateListStatus(rows, store), { keys: before, removed: 0 },
    'a partial restoration never rewrites the saved snapshot')
  assert.deepEqual(readJourneyCandidates(after, store), [rows[0].key, rows[2].key])
  // Visitor-supplied URLs are deliberately stricter than on-device recovery.
  assert.deepEqual(new URLSearchParams(candidateShareQuery(before, after)).get('candidates'), null)
  assert.deepEqual(restoreCandidateList(rows, store), before, 'reading does not silently rewrite saved data')
  store.setItem('carvista.buyer-candidates-session.v1', JSON.stringify({ version: 1, keys: [rows[0].key, rows[0].key] }))
  assert.equal(readJourneyCandidates(rows, store), null, 'duplicated session choices are rejected')
  store.setItem('carvista.verified-candidates.v1', JSON.stringify({ version: 1, keys: [rows[0].key, rows[0].key] }))
  assert.deepEqual(restoreCandidateListStatus(rows, store), { keys: [], removed: 0 },
    'an invalid saved list is not misreported as a withdrawn publication')
})

test('session planning state accepts only bounded numeric assumptions and at most three grade prices', () => {
  assert.deepEqual(cleanPlanningState({ spaceLength: '5200', spaceWidth: 2500, distanceKm: '12000', yenPerLitre: '170',
    purchaseBudgetMan: 350, email: 'person@example.com',
    purchaseByGrade: { [rows[0].key]: 3500000, 'bad<script>': 100, [rows[1].key]: -1 } }),
  { spaceLength: 5200, spaceWidth: 2500, distanceKm: 12000, yenPerLitre: 170, purchaseBudgetMan: 350,
    purchaseByGrade: { [rows[0].key]: 3500000 } })
  assert.deepEqual(cleanPlanningState({ distanceKm: 0, spaceLength: 100000, purchaseBudgetMan: Infinity }), {})
})

test('saved assumptions respect the form steps so restored inputs can be submitted', () => {
  const store = storage()
  store.setItem('carvista.buyer-planning.v1', JSON.stringify({ version: 1,
    values: { spaceLength: 5000.5, spaceWidth: 2200.1, limitHeight: 1900.5, sideMargin: 100.5,
      distanceKm: 10000.5, purchaseBudgetMan: 280.5, yenPerLitre: 170.05 } }))
  assert.deepEqual(readPlanningState(store), {}, 'legacy fractional entries must not poison the next form')
  assert.deepEqual(cleanPlanningState({ spaceLength: 5000, distanceKm: 10000,
    purchaseBudgetMan: 280, yenPerLitre: 170.1 }),
    { spaceLength: 5000, distanceKm: 10000, purchaseBudgetMan: 280, yenPerLitre: 170.1 })
})

test('empty or malformed saved quotes remain unknown instead of becoming zero yen', () => {
  const [first, second, third] = rows.map(row => row.key)
  assert.deepEqual(cleanPlanningState({ purchaseByGrade: { [first]: '', [second]: null, [third]: false },
    costByGrade: { [first]: { downPaymentYen: false, taxYen: '', annualRatePercent: false, loanMonths: [] } } }), {})
  assert.deepEqual(cleanPlanningState({ purchaseByGrade: { [first]: '0' }, costByGrade: { [first]: { taxYen: '0' } } }),
    { purchaseByGrade: { [first]: 0 }, costByGrade: { [first]: { taxYen: 0 } } },
    'a deliberately entered numeric zero remains available')
  const store = storage()
  store.setItem('carvista.buyer-planning.v1', JSON.stringify({ version: 1,
    values: { purchaseByGrade: { [first]: null, [second]: 2500000 } } }))
  assert.deepEqual(readPlanningState(store).purchaseByGrade, { [second]: 2500000 })
})

test('an invalid fourth quote cannot evict one of three valid estimates', () => {
  const store = storage()
  for (const [index, row] of rows.entries()) {
    assert.ok(updatePlanningState({ purchaseByGrade: { [row.key]: 2000000 + index },
      costByGrade: { [row.key]: { taxYen: 30000 + index } } }, store))
  }
  const before = readPlanningState(store)
  assert.ok(updatePlanningState({ purchaseByGrade: { [replacement]: '' },
    costByGrade: { [replacement]: { taxYen: null } } }, store))
  assert.deepEqual(readPlanningState(store), before)
  assert.ok(updatePlanningState({ purchaseByGrade: { [replacement]: 2500000 } }, store))
  assert.equal(readPlanningState(store).purchaseByGrade[replacement], 2500000)
})

test('session state handoff merges parking and fuel inputs without an external request', () => {
  const store = storage()
  assert.equal(updatePlanningState({ spaceLength: 5200, spaceWidth: 2500 }, store), true)
  assert.equal(updatePlanningState({ distanceKm: 12000, purchaseByGrade: { [rows[0].key]: 3000000 } }, store), true)
  assert.deepEqual(readPlanningState(store), { spaceLength: 5200, spaceWidth: 2500, distanceKm: 12000,
    purchaseByGrade: { [rows[0].key]: 3000000 } })
  assert.equal(clearPlanningState(store), true)
  assert.deepEqual(readPlanningState(store), {})
})

test('operating cost assumptions remain grade specific, bounded and session only', () => {
  const store = storage()
  updatePlanningState({ costByGrade: { [rows[0].key]: { taxYen: 30500, insuranceYen: 60000, downPaymentYen: 800000,
    annualRatePercent: 2.45, email: 'secret@example.com', resale3Yen: -1 } } }, store)
  updatePlanningState({ costByGrade: { [rows[1].key]: { maintenanceYen: 75000 } }, purchaseBudgetMan: 300 }, store)
  assert.deepEqual(readPlanningState(store).costByGrade, {
    [rows[0].key]: { downPaymentYen: 800000, taxYen: 30500, insuranceYen: 60000, annualRatePercent: 2.45 },
    [rows[1].key]: { maintenanceYen: 75000 },
  })
  assert.ok(!JSON.stringify([...store.raw.values()]).includes('secret@example.com'))
})

test('optional seven-year resale stays per grade in this tab and clears without affecting other terms', () => {
  const store = storage()
  updatePlanningState({ costByGrade: { [rows[0].key]: { resale7Yen: 850000, resale5Yen: 1100000 },
    [rows[1].key]: { resale7Yen: 650000 } } }, store)
  assert.deepEqual(readPlanningState(store).costByGrade[rows[0].key], { resale5Yen: 1100000, resale7Yen: 850000 })
  assert.equal(new URLSearchParams(candidateShareQuery([rows[0].key, rows[1].key], rows)).has('resale7Yen'), false)
  assert.ok(removePlanningValue('resale7Yen', store, rows[0].key))
  assert.deepEqual(readPlanningState(store).costByGrade[rows[0].key], { resale5Yen: 1100000 })
  assert.deepEqual(readPlanningState(store).costByGrade[rows[1].key], { resale7Yen: 650000 })
  assert.deepEqual(cleanPlanningState({ costByGrade: { [rows[0].key]: { resale7Yen: -1 } } }), {})
})

test('entered annual parking costs stay grade specific and can be removed independently', () => {
  const store = storage()
  const [first, second] = rows.map(row => row.key)
  updatePlanningState({ costByGrade: { [first]: { parkingYen: 120000 }, [second]: { parkingYen: 0 } } }, store)
  assert.equal(readPlanningState(store).costByGrade[first].parkingYen, 120000)
  assert.equal(readPlanningState(store).costByGrade[second].parkingYen, 0)
  assert.ok(!candidateShareQuery([first, second], rows).includes('parkingYen'))
  assert.ok(removePlanningValue('parkingYen', store, first))
  assert.equal(readPlanningState(store).costByGrade[first], undefined)
  assert.equal(readPlanningState(store).costByGrade[second].parkingYen, 0)
  assert.deepEqual(cleanPlanningState({ costByGrade: { [first]: { parkingYen: '' } } }), {})
})

test('principal-only loan amount and repayment months resume for the same published grade', () => {
  const store = storage()
  const key = rows[0].key
  assert.ok(updatePlanningState({ costByGrade: { [key]: { loanPrincipalYen: 1234000, loanMonths: 84,
    annualRatePercent: 2.45 }, [rows[1].key]: { loanPrincipalYen: 900000, loanMonths: 60 } } }, store))
  assert.deepEqual(readPlanningState(store).costByGrade[key],
    { annualRatePercent: 2.45, loanPrincipalYen: 1234000, loanMonths: 84 })
  assert.deepEqual(readPlanningState(store).costByGrade[rows[1].key], { loanPrincipalYen: 900000, loanMonths: 60 })
  const shared = candidateShareQuery([key, rows[1].key], rows)
  assert.ok(!shared.includes('loanPrincipalYen') && !shared.includes('loanMonths'))
  assert.ok(removePlanningValue('loanPrincipalYen', store, key))
  assert.ok(removePlanningValue('loanMonths', store, key))
  assert.deepEqual(readPlanningState(store).costByGrade[key], { annualRatePercent: 2.45 })
  assert.deepEqual(readPlanningState(store).costByGrade[rows[1].key], { loanPrincipalYen: 900000, loanMonths: 60 })
})

test('invalid or forged loan assumptions cannot be restored as a usable grade', () => {
  const key = rows[0].key
  assert.deepEqual(cleanPlanningState({ costByGrade: { [key]: { loanPrincipalYen: 1234500.5, loanMonths: 181 },
    'forged<script>': { loanPrincipalYen: 900000, loanMonths: 60 } } }), {})
  assert.deepEqual(cleanPlanningState({ costByGrade: { [key]: { loanPrincipalYen: 0, loanMonths: 0 } } }), {})
  assert.deepEqual(cleanPlanningState({ costByGrade: { [key]: { loanPrincipalYen: 100000000, loanMonths: 1 } } }),
    { costByGrade: { [key]: { loanPrincipalYen: 100000000, loanMonths: 1 } } })
  assert.deepEqual(cleanPlanningState({ costByGrade: { [key]: { loanPrincipalYen: 1234501, loanMonths: 60 } } }),
    { costByGrade: { [key]: { loanPrincipalYen: 1234501, loanMonths: 60 } } })
})

test('an unassigned B offer never becomes the verified A grade loan amount', () => {
  const store = storage()
  const [first, second] = rows.map(row => row.key)
  updatePlanningState({ purchaseByGrade: { [first]: 2800000, [second]: 2100000 },
    costByGrade: { [first]: { downPaymentYen: 300000, loanPrincipalYen: 2500000, loanMonths: 84, annualRatePercent: 2.4 },
      [second]: { downPaymentYen: 100000, loanPrincipalYen: 2000000, loanMonths: 60 } } }, store)
  assert.equal(clearGradeFinanceForUnboundOffer(first, store), true)
  const state = readPlanningState(store)
  assert.equal(state.purchaseByGrade[first], undefined)
  assert.deepEqual(state.costByGrade[first], { loanMonths: 84, annualRatePercent: 2.4 })
  assert.equal(state.purchaseByGrade[second], 2100000)
  assert.deepEqual(state.costByGrade[second], { downPaymentYen: 100000, loanPrincipalYen: 2000000, loanMonths: 60 })
  assert.equal(clearGradeFinanceForUnboundOffer('forged<script>', store), false)
  assert.deepEqual(readPlanningState(store), state)
  assert.equal(store.getItem('carvista.verified-candidates.v1'), null)
})

test('replacing a compared car retains the newly entered price and costs', () => {
  const store = storage()
  for (const [index, row] of rows.entries()) {
    updatePlanningState({ purchaseByGrade: { [row.key]: 2000000 + index },
      costByGrade: { [row.key]: { taxYen: 30000 + index } } }, store)
  }
  updatePlanningState({ purchaseByGrade: { [replacement]: 2500000 },
    costByGrade: { [replacement]: { taxYen: 40000 } } }, store)
  const after = readPlanningState(store)
  assert.equal(after.purchaseByGrade[replacement], 2500000)
  assert.deepEqual(after.costByGrade[replacement], { taxYen: 40000 })
  assert.equal(Object.keys(after.purchaseByGrade).length, 3)
  assert.equal(Object.keys(after.costByGrade).length, 3)
  assert.equal(after.purchaseByGrade[rows[0].key], undefined)
  updatePlanningState({ costByGrade: { [replacement]: { insuranceYen: 60000 } } }, store)
  assert.deepEqual(readPlanningState(store).costByGrade[replacement], { taxYen: 40000, insuranceYen: 60000 })
})

test('article comparison selections recover two exact grade candidates without local save', () => {
  const selection = [
    { car: { slug: 'noah' }, index: 3, specId: '2022-10141632' },
    { car: { slug: 'voxy' }, index: 3, specId: '2022-10141626' },
  ]
  assert.deepEqual(exactComparisonKeys(selection, rows), rows.slice(0, 2).map(row => row.key))
  assert.deepEqual(exactComparisonKeys([selection[0], selection[0]], rows), [])
  assert.deepEqual(exactComparisonKeys([selection[0], { ...selection[1], specId: 'invented' }], rows), [])
})

test('temporary shortlist survives same-tab parking and checklist routes, but rejects forged grades', () => {
  const store = storage()
  assert.equal(readJourneyCandidates(rows, store), null)
  assert.ok(writeJourneyCandidates([rows[0].key, rows[1].key], rows, store))
  assert.deepEqual(readJourneyCandidates(rows, store), [rows[0].key, rows[1].key])
  assert.deepEqual(routeCandidatesForSpec(rows[1].key, readJourneyCandidates(rows, store), rows), [rows[0].key, rows[1].key])
  assert.deepEqual(routeCandidatesForSpec(rows[2].key, readJourneyCandidates(rows, store), rows), [rows[2].key, rows[0].key, rows[1].key])
  assert.deepEqual(routeCandidatesForSpec('forged:0:id', [rows[0].key], rows), [])
  assert.equal(writeJourneyCandidates(['forged:0:id'], rows, store), false)
  assert.ok(writeJourneyCandidates([], rows, store))
  assert.deepEqual(readJourneyCandidates(rows, store), [])
})

test('returning from the third candidate puts its exact grade into the detailed comparison pair', () => {
  const store = storage()
  const original = rows.map(row => row.key)
  assert.ok(writeJourneyCandidates(original, rows, store))
  const returning = routeCandidatesForSpec(rows[2].key, readJourneyCandidates(rows, store), rows)
  assert.deepEqual(returning, [rows[0].key, rows[2].key, rows[1].key])
  assert.ok(writeJourneyCandidates(returning, rows, store))
  const query = new URLSearchParams({ candidates: returning.join(','), journey: 'return' })
  assert.deepEqual(query.get('candidates').split(',').slice(0, 2), [rows[0].key, rows[2].key])
  assert.deepEqual(readJourneyCandidates(rows, store), returning)
  assert.deepEqual(routeCandidatesForSpec(rows[2].key, returning, rows), returning, 'repeated visits do not reshuffle candidates')
  assert.deepEqual(routeCandidatesForSpec(rows[1].key, original, rows), original, 'the original first two remain stable')
  assert.deepEqual(routeCandidatesForSpec('forged:0:grade', original, rows), [], 'unpublished grades never enter the return link')
})

test('cleared price, annual cost, or parking value cannot reappear on the next screen', () => {
  const store = storage()
  updatePlanningState({ spaceLength: 5400, purchaseByGrade: { [rows[0].key]: 2500123 },
    costByGrade: { [rows[0].key]: { downPaymentYen: 500123, annualRatePercent: 2.5 } } }, store)
  assert.ok(removePlanningValue('spaceLength', store))
  assert.ok(removePlanningValue('purchaseYen', store, rows[0].key))
  assert.ok(removePlanningValue('annualRatePercent', store, rows[0].key))
  assert.deepEqual(readPlanningState(store), { costByGrade: { [rows[0].key]: { downPaymentYen: 500123 } } })
  assert.equal(removePlanningValue('email', store), false)
})
