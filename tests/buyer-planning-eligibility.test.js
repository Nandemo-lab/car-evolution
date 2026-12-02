import test from 'node:test'
import assert from 'node:assert/strict'
import { planningEligibility, planningNumberInput, planningRateInput, clearPlanningInputs, loanRateRequired, enteredOwnershipYears, ownershipNetLabel } from '../src/buyer-planning-ui.js'
import { annualFuelComparison } from '../src/vehicle-running-cost.js'
import { compareOwnershipCosts } from '../src/ownership-cost.js'
import { readPlanningState, updatePlanningState, clearPlanningState } from '../src/vehicle-planning-state.js'
import { shortlistFilterStatus } from '../src/vehicle-selection-journey.js'

const row = (name, cycle, kmPerL, powertrain = 'ガソリン') => ({
  car: { vehicleName: name }, spec: { grade: '2020年 X FF', fuelEconomy: cycle ? { cycle, kmPerL } : undefined, powertrain },
})

test('a one-car or unsupported-grade journey explains the next action before asking for prices', () => {
  assert.match(planningEligibility([row('ノア', 'WLTC', 15)]), /2台以上/)
  assert.match(planningEligibility([row('ノア', 'WLTC', 15), row('セレナ', null, null)]), /セレナ.*候補を変更/)
  assert.match(planningEligibility([row('ノア', 'WLTC', 15), row('プリウス', 'WLTC', 25, 'プラグインハイブリッド')]), /プリウス.*見積・ローン/)
  assert.match(planningEligibility([row('ノア', 'WLTC', 15), row('型式のみ確認', 'WLTC', 18, null)]), /型式のみ確認.*動力方式が確認できません/)
})

test('mixed test cycles are rejected even when both figures exist, while a matching pair remains available', () => {
  assert.match(planningEligibility([row('ノア', 'JC08', 16), row('ヴォクシー', 'WLTC', 15)]), /JC08とWLTC/)
  assert.equal(planningEligibility([row('ノア', 'JC08', 16), row('ヴォクシー', 'JC08', 14.8)]), null)
})

test('a mixed premium-fuel pair reports its real blocker instead of a fictitious cycle mismatch', () => {
  const selected = [row('フォレスター', 'JC08', 13.2, '無鉛プレミアムガソリン'),
    row('別の仕様', 'JC08', 14.4, 'ガソリン')]
  const explanation = planningEligibility(selected)
  assert.match(explanation, /プレミアムガソリン指定と他の燃料指定が混在/)
  assert.doesNotMatch(explanation, /燃費測定方式が.*異なります/)
  assert.match(explanation, /候補を変更するか/)
})

test('a saved grade outside the active seat filter cannot enter ownership costs', () => {
  const candidates = [row('ノア', 'WLTC', 15), row('シエンタ', 'WLTC', 16)]
    .map((item, index) => ({ ...item, key: `grade:${index}:verified`, spec: { ...item.spec, seats: index === 0 ? 7 : 5 } }))
  const keys = candidates.map(item => item.key)
  const status = shortlistFilterStatus(keys, candidates, candidates.filter(item => item.spec.seats === 7))
  assert.deepEqual(status.outside, [keys[1]])
  const warning = status.outside.length ? '検索条件から外れた候補があります。' : null
  assert.equal(planningEligibility(candidates, warning), warning)
  assert.equal(planningEligibility(candidates, null), null, 'removing the filter makes both verified grades comparable again')
})

test('a decimal fuel price survives the pair comparison handoff to the ownership form', () => {
  const fuelInput = planningNumberInput('yenPerLitre', '燃料単価', 1, 1000, 170.5)
  assert.match(fuelInput, /name="yenPerLitre"[^>]*inputmode="decimal"[^>]*step="0\.1"[^>]*value="170\.5"/)
  assert.match(planningNumberInput('distanceKm', '走行距離', 1, 100000), /step="1"/)
  const store = new Map()
  const session = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  const economy = { cycle: 'WLTC', kmPerL: 20 }
  const values = { distanceKm: 10000, yenPerLitre: 170.5 }
  const pair = annualFuelComparison({ ...values, leftEconomy: economy, rightEconomy: economy, leftPriceYen: '', rightPriceYen: '' })
  assert.equal(updatePlanningState(values, session), true)
  const saved = readPlanningState(session)
  assert.equal(saved.yenPerLitre, 170.5)
  const candidate = key => ({ key, economy, powertrain: 'ガソリン', purchaseYen: 2500000, downPaymentYen: 2500000, annualRatePercent: 0,
    taxYen: 30000, insuranceYen: 60000, maintenanceYen: 50000, resaleYen: { 3: 1200000, 5: 800000, 10: 200000 } })
  const ownership = compareOwnershipCosts({ candidates: [candidate('a'), candidate('b')], ...saved })
  assert.equal(ownership.rows[0].fuelYen, pair.leftAnnualYen)
})

test('the rate field is optional only after a full cash payment is entered', () => {
  assert.equal(loanRateRequired('2500000', '2500000'), false)
  for (const [price, down] of [['2500000', ''], ['', ''], ['2500000', '500000'], ['2500000', '2499999']]) {
    assert.equal(loanRateRequired(price, down), true)
  }
})

test('ownership rate accepts the actual quoted precision while retaining bounds', () => {
  assert.match(planningRateInput('annualRatePercent0', 1.325), /min="0" max="30" step="any"[^>]*value="1.325"/)
})

test('resale quotes select only periods entered for every candidate', () => {
  assert.deepEqual(enteredOwnershipYears([{ 3: '1200000', 5: '', 7: '', 10: '' },
    { 3: '800000', 5: '', 7: '', 10: '' }]), [3])
  assert.deepEqual(enteredOwnershipYears([{ 3: '', 5: '0', 7: '', 10: '200000' },
    { 3: '', 5: '100000', 7: '', 10: '0' }]), [5, 10], 'explicit zero remains a quote')
  assert.throws(() => enteredOwnershipYears([{ 3: '' }, { 3: '' }]), /1つ以上/)
  assert.throws(() => enteredOwnershipYears([{ 3: '1200000' }, { 3: '' }]), /全候補の3年後/)
})

test('a negative ownership total is identified as a net receipt, not a negative bill', () => {
  assert.equal(ownershipNetLabel(-580000), '差引受取580,000円')
  assert.equal(ownershipNetLabel(0), '差引負担0円')
})

test('clearing buyer assumptions announces every changed field to the linked fuel calculator', () => {
  const fields = [10000, 170.5, 2500000, ''].map(value => Object.assign(new EventTarget(), { value: String(value) }))
  const observed = []
  fields.forEach((field, index) => field.addEventListener('input', event => observed.push([index, field.value, event.bubbles])))
  const store = new Map()
  const session = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) }
  updatePlanningState({ distanceKm: 10000, yenPerLitre: 170.5 }, session)
  clearPlanningState(session)
  clearPlanningInputs({ querySelectorAll: selector => selector === 'input' ? fields : [] })
  assert.deepEqual(observed, [[0, '', true], [1, '', true], [2, '', true]])
  assert.deepEqual(fields.map(field => field.value), ['', '', '', ''])
  assert.deepEqual(readPlanningState(session), {})
})
