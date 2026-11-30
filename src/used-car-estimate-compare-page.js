import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { compareUsedOffers } from './used-offer-compare.js'
import { estimateAutoLoan } from './auto-loan-estimate.js'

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
loanForm?.addEventListener('input', () => { loanResult.textContent = '' })
loanForm?.addEventListener('submit', event => {
  event.preventDefault()
  try {
    const estimate = estimateAutoLoan(Object.fromEntries(new FormData(loanForm).entries()))
    const yen = value => value.toLocaleString('ja-JP')
    const schedule = estimate.months === 1 ? `1回の返済は約${yen(estimate.finalPayment)}円。`
      : `初回から${estimate.months - 1}回は約${yen(estimate.regularPayment)}円、最終回は約${yen(estimate.finalPayment)}円。`
    loanResult.textContent = `${schedule}総返済額は約${yen(estimate.total)}円、うち利息は約${yen(estimate.interest)}円です。入力金利が全期間固定という仮定です。`
  } catch {
    loanResult.textContent = '借入額0.1〜10000万円（0.1万円単位）、年利0〜30%、返済回数1〜180か月を入力してください。'
  }
})
