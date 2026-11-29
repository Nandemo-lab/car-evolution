import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './replacement-cost.css'
import { trackEvent } from './analytics.js'
import { compareReplacementCosts } from './replacement-cost.js'
trackEvent('guide_view', { guide_id: 'voxy_80_used_check' })
const form = document.getElementById('replacement-cost-form')
form?.addEventListener('submit', (event) => {
  event.preventDefault()
  const result = document.getElementById('replacement-cost-result')
  const values = Object.fromEntries(new FormData(form).entries())
  try {
    const comparison = compareReplacementCosts(values)
    const cheaper = comparison.saving === 0 ? '差額は同じです' : `${comparison.saving}万円の差で${comparison.separateSaleDifference < comparison.tradeInDifference ? '別売却' : '下取り'}の方が小さくなります`
    result.textContent = `下取りなら差額${comparison.tradeInDifference}万円、別に売るなら差額${comparison.separateSaleDifference}万円。${cheaper}。引き渡し条件も比べてください。`
    trackEvent('replacement_cost_compare', { guide_id: 'voxy_80_used_check' })
  } catch {
    result.textContent = '見積書と売却見積もりの4つの金額を、0万円以上で入力してください。'
  }
})
