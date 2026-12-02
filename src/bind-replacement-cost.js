import { compareReplacementCosts } from './replacement-cost.js'
import { trackEvent } from './analytics.js'
import { bindResultFreshness } from './calculation-freshness.js'

// The quote amounts remain in the browser. Analytics receives only the guide ID.
export function bindReplacementCost(guideId) {
  const form = document.getElementById('replacement-cost-form')
  const result = document.getElementById('replacement-cost-result')
  if (!form || !result) return
  bindResultFreshness(form, result, '見積額が変わりました。再計算してください。')
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form).entries())
    try {
      const comparison = compareReplacementCosts(values)
      const smaller = comparison.separateSaleDifference < comparison.tradeInDifference ? '別売却' : '下取り'
      const describe = value => value < 0 ? `売却手取りが購入額を${Math.abs(value)}万円上回る計算` : `実質負担${value}万円`
      const answer = comparison.saving === 0 ? '計算上の負担は同じです' : `${comparison.saving}万円の差で${smaller}の負担が小さくなります`
      result.textContent = `下取りなら${describe(comparison.tradeInDifference)}、別に売るなら${describe(comparison.separateSaleDifference)}。${answer}。残債精算と入金・引き渡し条件も比べてください。`
      trackEvent('replacement_cost_compare', { guide_id: guideId })
    } catch {
      result.textContent = '見積書と売却見積もりの4つの金額を、0万円以上で入力してください。'
    }
  })
}
