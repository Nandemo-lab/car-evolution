import test from 'node:test'
import assert from 'node:assert/strict'
import { purchaseCandidateView } from '../src/purchase-candidate-search.js'
import { fuelCostEligibility } from '../src/vehicle-running-cost.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import voxy from '../src/cars/voxy.js'
import noah from '../src/cars/noah.js'

const row = (key, year, cycle, powertrain = 'ガソリン') => ({
  key, year, spec: { powertrain, fuelEconomy: cycle ? { cycle, kmPerL: 15 } : undefined },
})
const old = row('old', 2007, '10・15')
const missing = row('missing', 2026, null)
const jc = row('jc', 2016, 'JC08')
const latest = row('latest', 2026, 'WLTC')
const older = row('older', 2022, 'WLTC')
const premium = row('premium', 2023, 'WLTC', '無鉛プレミアムガソリン')
const bev = row('bev', 2026, 'WLTC', '電気自動車')
const rows = [old, missing, jc, older, latest, premium, bev]
const keys = view => view.items.map(i => i.row.key)

test('purchase ranks latest verified eligible rows and keeps excluded rows available for review', () => {
  const view = purchaseCandidateView(rows, [], { purchase: true })
  assert.equal(view.availableCount, 4)
  assert.equal(view.unavailableCount, 3)
  assert.deepEqual(keys(view), ['latest', 'premium', 'older', 'jc'])
  const unavailable = purchaseCandidateView(rows, [], { purchase: true, includeUnavailable: true })
  assert.deepEqual(keys(unavailable), ['old', 'missing', 'bev'])
  assert.ok(unavailable.items.every(item => item.reason && item.reason === fuelCostEligibility([item.row.spec,item.row.spec])))
})

test('purchase compatibility checks use the exact planner fuel policy for one or more selected grades', () => {
  for (const selected of [[older], [older, latest]]) {
    const view = purchaseCandidateView(rows, selected, { purchase: true })
    assert.deepEqual(keys(view), ['latest', 'older'])
    assert.ok(view.items.every(i => !fuelCostEligibility([...selected.map(r=>r.spec),i.row.spec])))
    const unavailable = purchaseCandidateView(rows, selected, { purchase: true, includeUnavailable: true })
    assert.match(unavailable.items.find(i=>i.row===jc).reason, /測定方式/)
    assert.match(unavailable.items.find(i=>i.row===premium).reason, /プレミアム/)
  }
})

test('old or mismatched shortlist offers valid replacement rows, without making that shortlist cost eligible', () => {
  for (const selected of [[old], [jc, older]]) {
    const view = purchaseCandidateView(rows, selected, { purchase: true })
    assert.ok(view.selectedReason)
    assert.deepEqual(keys(view), ['latest','premium','older','jc'])
    assert.ok(view.items.every(i=>!i.ownReason))
  }
})

test('visual mode preserves all rows and exact catalogue order independently of selection', () => {
  const view = purchaseCandidateView(rows, [latest], { purchase: false })
  assert.deepEqual(keys(view), rows.map(row=>row.key))
  assert.equal(view.items[0].row, old)
})

test('actual VOXY first page is all cost-eligible and next NOAH search is compatible', () => {
  const real = verifiedVehicleRows([{...voxy,slug:'voxy'},{...noah,slug:'noah'}])
  const matching = filterVerifiedVehicles(real, { vehicleQuery:'VOXY' })
  const view = purchaseCandidateView(matching,[],{purchase:true})
  assert.ok(matching.length >= 12)
  assert.ok(view.items.length>=12)
  assert.ok(view.items.slice(0,12).every(i=>!fuelCostEligibility([i.row.spec,i.row.spec])))
  const selected = view.items[0].row
  const next = purchaseCandidateView(filterVerifiedVehicles(real,{vehicleQuery:'NOAH'}),[selected],{purchase:true})
  assert.ok(next.items.length>=12)
  assert.ok(next.items.slice(0,12).every(i=>!fuelCostEligibility([selected.spec,i.row.spec])))
})
