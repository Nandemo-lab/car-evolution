import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { compareUsedOffers } from './used-offer-compare.js'
import { estimateAutoLoan } from './auto-loan-estimate.js'
import { compareAutoLoanTerms } from './auto-loan-scenarios.js'
import { readPlanningState } from './vehicle-planning-state.js'

const form = document.getElementById('standalone-offer-form')
const result = document.getElementById('standalone-offer-result')
form?.addEventListener('input', () => { result.textContent = '' })
form?.addEventListener('submit', event => {
  event.preventDefault()
  try {
    const values = Object.fromEntries(new FormData(form).entries())
    const { totalA, totalB, difference, lower } = compareUsedOffers(values)
    const lowerText = lower === 'same' ? '同額です。' : `候補${lower}が${difference}万円低い計算です。`
    result.textContent = `候補Aの差額は${totalA}万円、候補Bは${totalB}万円。${lowerText}保証・整備・修復歴・納車条件は別に確認してください。`
  } catch {
    result.textContent = '六つの金額を0以上、0.1万円単位で入力してください。未確認の費用を勝手に0円と扱わないでください。'
  }
})

const loanForm = document.getElementById('auto-loan-form')
const loanResult = document.getElementById('auto-loan-result')
if (loanForm) {
  loanForm.elements.principalMan.required = false
  const saved = readPlanningState((() => { try { return sessionStorage } catch { return null } })())
  const selected = new URLSearchParams(location.search).get('spec')
  const price = selected && saved.purchaseByGrade?.[selected]
  const budget = saved.purchaseBudgetMan
  const guidance = document.createElement('p')
  guidance.textContent = budget != null ? `比較画面で入力した購入予算の上限：${budget.toLocaleString('ja-JP')}万円。これは見積価格ではありません。` : '支払総額と頭金を入力すると、返済期間ごとの違いも表示できます。'
  loanForm.prepend(guidance)
  const fields = document.createElement('div')
  fields.innerHTML = `<label>支払総額（万円・期間比較時に入力）<input name="purchaseMan" type="number" min="0.1" max="10000" step="0.1" inputmode="decimal"></label><label>頭金・売却充当額（万円）<input name="downMan" type="number" min="0" max="9999.9" step="0.1" inputmode="decimal"></label>`
  loanForm.insertBefore(fields, loanForm.querySelector('button'))
  if (price != null) loanForm.elements.purchaseMan.value = price / 10000
  const terms = document.createElement('div'); terms.id = 'auto-loan-terms'; terms.setAttribute('role', 'status'); terms.setAttribute('aria-live', 'polite')
  loanResult.after(terms)
  loanForm.addEventListener('input', () => { terms.textContent = '' })
}
loanForm?.addEventListener('input', () => { loanResult.textContent = '' })
loanForm?.addEventListener('submit', event => {
  event.preventDefault()
  try {
    const values = Object.fromEntries(new FormData(loanForm).entries())
    const hasTerms = values.purchaseMan !== '' || values.downMan !== ''
    const comparison = hasTerms ? compareAutoLoanTerms(values) : null
    if (comparison) loanForm.elements.principalMan.value = comparison.principalMan
    const estimate = estimateAutoLoan({ ...values, principalMan: comparison?.principalMan ?? values.principalMan })
    const yen = value => value.toLocaleString('ja-JP')
    const schedule = estimate.months === 1 ? `1回の返済は約${yen(estimate.finalPayment)}円。`
      : `初回から${estimate.months - 1}回は約${yen(estimate.regularPayment)}円、最終回は約${yen(estimate.finalPayment)}円。`
    loanResult.textContent = `${schedule}総返済額は約${yen(estimate.total)}円、うち利息は約${yen(estimate.interest)}円です。入力金利が全期間固定という仮定です。`
    if (comparison) document.getElementById('auto-loan-terms').textContent = comparison.terms
      .map(item => `${item.months / 12}年：月々約${yen(item.regularPayment)}円（最終回${yen(item.finalPayment)}円）、利息合計約${yen(item.interest)}円`)
      .join('／')
  } catch {
    loanResult.textContent = '借入額、または支払総額と頭金を0.1万円単位で入力してください。年利0〜30%、返済回数1〜180か月です。'
  }
})
