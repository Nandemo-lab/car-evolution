import { compareReplacementCosts, replacementSaleBreakEven } from './replacement-cost.js'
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
      const threshold = replacementSaleBreakEven(values)
      const yen = n => Math.round(n * 10000).toLocaleString('ja-JP') + '円'
      const thresholdText = threshold.separateAlwaysLowerAtNonNegativeNetSale
        ? '入力した購入条件では別売却手取りが0円でも下取り案より最終負担が小さくなります。'
        : `別売却の手取りが${yen(threshold.minimumNonNegativeNetSaleMan)}なら、下取り案と最終負担が同じです。${threshold.signedMarginMan < 0 ? `今の別売却見積からあと${yen(threshold.extraNetSaleToEqualMan)}必要です。` : threshold.signedMarginMan > 0 ? `今の別売却見積はこの分岐額より${yen(threshold.signedMarginMan)}上です。` : '今の見積は同額になる分岐点です。'}`
      const smaller = comparison.separateSaleDifference < comparison.tradeInDifference ? '別売却' : '下取り'
      const describe = value => value < 0 ? `売却手取りが購入額を${Math.abs(value)}万円上回る計算` : `実質負担${value}万円`
      const answer = comparison.saving === 0 ? '計算上の負担は同じです' : `${comparison.saving}万円の差で${smaller}の負担が小さくなります`
      const liquidity = comparison.purchaseDayShortfallMan === undefined ? '' : comparison.purchaseDayShortfallMan === 0
        ? '入力した手元資金で購入日の支払いを賄える計算です。'
        : `入力した手元資金との差は${comparison.purchaseDayShortfallMan}万円です。`
      const day = comparison.purchaseDayShortfallMan === undefined ? '' : `借入金が購入日までに実行され、下取りが当日に控除される場合、下取り案の当日支払額は${comparison.tradePurchaseDayPaymentMan}万円、手元資金との差は${comparison.tradePurchaseDayShortfallMan}万円です。別売却の入金が購入後なら、別売却案の当日支払額は${comparison.separatePurchaseDayPaymentMan}万円、手元資金との差は${comparison.purchaseDayShortfallMan}万円です。借入元金と売却手取りは最終負担から再控除しません。`
      result.textContent = `下取りなら${describe(comparison.tradeInDifference)}、別に売るなら${describe(comparison.separateSaleDifference)}。${answer}。${thresholdText}売却手取りの分岐額は仮の比較条件で、実査定額や入金日の保証ではありません。別売却の入金が購入後で、購入額を現金一括で払う場合は、売却代金の入金前に${comparison.separatePurchaseBeforeSaleMan}万円を支払います。${day}${comparison.purchaseDayShortfallMan === undefined ? liquidity : ''}これは上記の最終負担への追加費用ではありません。ローン残債、借入・入金・引き渡し条件も確認してください。`
      trackEvent('replacement_cost_compare', { guide_id: guideId })
    } catch {
      result.textContent = '見積書と売却見積もりの4つの金額、手元資金と借入実行額を0万円以上・1円単位で確認してください。借入額を入れる場合は手元資金も入力します。'
    }
  })
}
