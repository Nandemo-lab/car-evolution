import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { compareUsedOffers, describeUsedOfferNet } from './used-offer-compare.js'
import { trackEvent } from './analytics.js'

trackEvent('guide_view', { guide_id: 'noah_voxy_80_used_compare' })
const form = document.getElementById('used-offer-form')
const result = document.getElementById('used-offer-result')
form?.addEventListener('input', () => {
  if (result) result.textContent = ''
})
form?.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!result) return
  try {
    const values = Object.fromEntries(new FormData(form).entries())
    const comparison = compareUsedOffers(values)
    const verdict = comparison.lower === 'same' ? '入力額では同額です。' : `入力額では候補${comparison.lower}が${comparison.difference}万円低い計算です。`
    result.textContent = `候補Aは${describeUsedOfferNet(comparison.totalA)}、候補Bは${describeUsedOfferNet(comparison.totalB)}。${verdict} 保証範囲・状態・引き渡し条件も照合してください。`
    trackEvent('used_offer_compare', { guide_id: 'noah_voxy_80_used_compare' })
  } catch {
    result.textContent = '6つの金額を0万円以上、0.1万円単位で入力してください。見積書にない費用は勝手に0円とせず、販売店に確認してください。'
  }
})
