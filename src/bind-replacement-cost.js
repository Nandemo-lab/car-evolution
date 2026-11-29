import { compareReplacementCosts } from './replacement-cost.js'
import { trackEvent } from './analytics.js'

// The quote amounts remain in the browser. Analytics receives only the guide ID.
export function bindReplacementCost(guideId) {
  const form = document.getElementById('replacement-cost-form')
  form?.addEventListener('submit', (event) => {
    event.preventDefault()
    const result = document.getElementById('replacement-cost-result')
    const values = Object.fromEntries(new FormData(form).entries())
    try {
      const comparison = compareReplacementCosts(values)
      const smaller = comparison.separateSaleDifference < comparison.tradeInDifference ? '別売却' : '下取り'
      const answer = comparison.saving === 0 ? '差額は同じです' : `${comparison.saving}万円の差で${smaller}の方が小さくなります`
      result.textContent = `下取りなら差額${comparison.tradeInDifference}万円、別に売るなら差額${comparison.separateSaleDifference}万円。${answer}。引き渡し条件も比べてください。`
      trackEvent('replacement_cost_compare', { guide_id: guideId })
    } catch {
      result.textContent = '見積書と売却見積もりの4つの金額を、0万円以上で入力してください。'
    }
  })
}
