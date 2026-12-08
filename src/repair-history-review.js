import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './repair-history-review.css'
import { trackEvent } from './analytics.js'

import { reviewRepairHistory, repairHistoryPurchaseCash } from './repair-history-review-core.js'

const form = document.querySelector('#repair-history-review-form')
if (form) {
  trackEvent('guide_view', { guide_id: 'used-car-repair-history-display-check' })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(form)
    const result = reviewRepairHistory(Object.fromEntries(data.entries()))
    const output = document.querySelector('#repair-history-review-result')
    const heading = document.createElement('strong')
    heading.textContent = result.heading
    const list = document.createElement('ul')
    for (const task of result.tasks) {
      const item = document.createElement('li')
      item.textContent = task
      list.append(item)
    }
    output.replaceChildren(heading, list)
    const cashInput = Object.fromEntries(data.entries())
    if (['purchaseYen', 'separateRepairYen', 'sellerRepairYen', 'borrowingYen', 'cashYen', 'repairDue']
      .some(name => String(cashInput[name] ?? '').trim() !== '')) {
      const cash = document.createElement('p')
      try {
        const amounts = repairHistoryPurchaseCash(cashInput)
        const yen = amount => `${amount.toLocaleString('ja-JP')}円`
        cash.textContent = `書面にある購入総額と別払い修理費で、自分が払う確定修理費は${yen(amounts.repairOwnYen)}です。購入日に必要な現金は${yen(amounts.purchaseDayCashNeedYen)}、手元資金との不足は${yen(amounts.purchaseDayGapYen)}です。修理代を後日払う場合、その時点に${yen(amounts.laterRepairYen)}を別に用意します。間に別の入金がない場合、購入と修理が済むまでの追加現金は合計最大${yen(amounts.totalGapAfterRepairYen)}です。販売店の直接負担額を値引きや売却手取りとして再控除しません。これは修復歴の確認済み判定や修理の安全性を示しません。`
      } catch (error) {
        cash.textContent = error instanceof Error ? error.message : '書面と入力額を確認してください。'
      }
      output.append(cash)
    }
  })
  form.addEventListener('reset', () => {
    document.querySelector('#repair-history-review-result').replaceChildren()
  })
}
