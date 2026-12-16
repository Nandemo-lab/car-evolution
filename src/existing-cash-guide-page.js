import './used-offer-compare.css'
import { compareRepairWarrantyQuotes, secondCarCashPaths, inspectionSaleCashPaths } from './existing-cash-decisions.js'

const root = document.querySelector('[data-existing-cash-decision]')
const form = root?.querySelector('form')
const output = root?.querySelector('[role="status"]')
const format = amount => `${Math.abs(amount).toLocaleString('ja-JP')}円`
const signed = amount => amount < 0 ? `不足 ${format(amount)}` : `残り ${format(amount)}`
const result = {
  'used-car-estimate-repair-warranty-total': values => {
    const { a, b, differenceYen } = compareRepairWarrantyQuotes(values)
    return `A 納車時 ${format(a.dueYen)}、B 納車時 ${format(b.dueYen)}。${differenceYen === 0 ? '支払額は同額' : `${differenceYen > 0 ? 'A' : 'B'}が${format(differenceYen)}高い`}。保証範囲や実車状態は金額差と別に確認してください。`
  },
  'second-car-household-first-year-overlapping-cost': values => {
    const cash = secondCarCashPaths(values)
    return `初年度の既知の支払・入金：旧車を12か月残す案の支払 ${format(cash.keepOutflowYen)}。旧車を指定月に売る案は売却清算前の支払 ${format(cash.sellBeforeSettlementYen)}、売却金と残債清算の差 ${signed(-cash.settlementCashYen)}、差引の現金支払 ${signed(-cash.sellNetCashYen)}。重なる月の支払は最大 ${format(cash.overlapMonthlyYen)}。旧車を残す案では車の残存価値を含めず、総保有費の優劣は判定しません。`
  },
  'inspection-before-replacement-repair-or-sell': values => {
    const cash = inspectionSaleCashPaths(values)
    return `車検前に売る案：売却金から代替交通 ${format(cash.earlierTransitYen)}を引き ${signed(cash.earlyNetCashYen)}。車検後に売る案：車検と使用中の維持費 ${format(cash.laterHoldingYen)}を引き ${signed(cash.laterNetCashYen)}。受取時期が異なるため、将来の査定保証と納車日を照合してください。`
  },
}
if (form && output && result[root.dataset.existingCashDecision]) {
  form.addEventListener('submit', event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    try { output.textContent = result[root.dataset.existingCashDecision](values) }
    catch (error) { output.textContent = error instanceof RangeError ? error.message : '計算できません。入力を確認してください。' }
  })
}
