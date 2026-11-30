import test from 'node:test'
import assert from 'node:assert/strict'
import { saveCandidateList, restoreCandidateList, clearSavedCandidates } from '../src/vehicle-selection-journey.js'
import { cleanPlanningState, updatePlanningState, readPlanningState, clearPlanningState } from '../src/vehicle-planning-state.js'

const storage = () => {
  const data = new Map()
  return { setItem: (key, value) => data.set(key, value), getItem: key => data.get(key) ?? null,
    removeItem: key => data.delete(key), raw: data }
}
const rows = [{ key: 'noah:3:2022-10141632' }, { key: 'voxy:3:2022-10141626' }, { key: 'sienta:2:2022-10144761' }]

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

test('saved candidate data cannot load unknown, duplicate or excessive grade keys', () => {
  const store = storage()
  for (const keys of [[rows[0].key, rows[0].key], [...rows.map(row => row.key), rows[0].key], ['noah:3:invented']]) {
    store.setItem('carvista.verified-candidates.v1', JSON.stringify({ version: 1, keys }))
    assert.deepEqual(restoreCandidateList(rows, store), [])
  }
})

test('session planning state accepts only bounded numeric assumptions and at most three grade prices', () => {
  assert.deepEqual(cleanPlanningState({ spaceLength: '5200', spaceWidth: 2500, distanceKm: '12000', yenPerLitre: '170',
    purchaseBudgetMan: 350, email: 'person@example.com',
    purchaseByGrade: { [rows[0].key]: 3500000, 'bad<script>': 100, [rows[1].key]: -1 } }),
  { spaceLength: 5200, spaceWidth: 2500, distanceKm: 12000, yenPerLitre: 170, purchaseBudgetMan: 350,
    purchaseByGrade: { [rows[0].key]: 3500000 } })
  assert.deepEqual(cleanPlanningState({ distanceKm: 0, spaceLength: 100000, purchaseBudgetMan: Infinity }), {})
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
