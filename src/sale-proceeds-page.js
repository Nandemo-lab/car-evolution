import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { saleProceeds } from './sale-proceeds.js'
import { bindResultFreshness } from './calculation-freshness.js'

const form = document.getElementById('sale-proceeds-form')
const result = document.getElementById('sale-proceeds-result')
if (form && result) {
  bindResultFreshness(form, result, '見積額が変わりました。再計算してください。')
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      const numbers = saleProceeds(Object.fromEntries(new FormData(form).entries()))
      const yen = amount => amount.toLocaleString('ja-JP')
      const sale = numbers.settlementShortfallYen > 0
        ? `売却見積額だけでは残債と確定費用に足りず、追加で${yen(numbers.settlementShortfallYen)}円の精算資金が必要です。購入への充当額は0円です。`
        : `残債と確定費用を精算した後、購入に充当できる手取りは${yen(numbers.netYen)}円です。`
      const purchase = numbers.purchaseAfterSaleYen === undefined ? ''
        : numbers.surplusAfterPurchaseYen > 0
          ? ` 購入支払総額を手取りで払った後に${yen(numbers.surplusAfterPurchaseYen)}円残る計算です。`
          : ` 購入支払総額から手取りを一度だけ控除し、不足精算額を加味した最終負担は${yen(numbers.purchaseAfterSaleYen)}円です。`
      const timing = numbers.purchaseAfterSaleYen === undefined ? ''
        : numbers.purchaseDayPaymentYen === undefined
          ? ' 購入日の借入実行額は未確認のため、売却入金前の支払額と不足額は計算していません。借入なしが確定している場合は0万円を入力してください。'
          : ` 売却代金の入金が購入後なら、購入日に借入${yen(numbers.purchaseDayBorrowingYen)}円が実行された後の支払は${yen(numbers.purchaseDayPaymentYen)}円です。${numbers.purchaseDayShortfallYen === undefined ? '手元資金は未入力のため購入日の不足額は計算していません。' : `入力した手元資金で不足する額は${yen(numbers.purchaseDayShortfallYen)}円です。`}借入元金は最終負担から差し引かず、利息・手数料もこの計算に含みません。`
      result.textContent = `${sale}${purchase}${timing} 売却額の入金日、ローン完済と所有権解除の手続き、買取条件を契約先に確認してください。`
    } catch (error) {
      result.textContent = error instanceof RangeError ? error.message : '入力額を確認してください。'
    }
  })
}
