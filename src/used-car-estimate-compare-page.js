import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { compareUsedOffers } from './used-offer-compare.js'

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
