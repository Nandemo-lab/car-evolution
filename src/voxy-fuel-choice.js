import './voxy-fuel-choice.css'
import { compareVoxyFuelChoice } from './voxy-fuel-choice-math.js'

const form = typeof document !== 'undefined' && document.querySelector('#voxy-fuel-choice-form')
if (form) {
  const result = document.querySelector('#voxy-fuel-choice-result')
  const yen = value => `${Math.round(value).toLocaleString('ja-JP')}円`
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (!form.reportValidity()) return
    const fields = new FormData(form)
    try {
      const input = Object.fromEntries([...fields].map(([key, value]) => [key, value === '' ? NaN : Number(value)]))
      const { gasAnnualFuel, hybridAnnualFuel, annualSaving, purchaseGap, fuelOnlyYears } = compareVoxyFuelChoice(input)
      const annualDifference = annualSaving >= 0
        ? `ハイブリッドの燃料費が年${yen(annualSaving)}少ない計算です。`
        : `ガソリン車の燃料費が年${yen(-annualSaving)}少ない計算です。`
      const gapDescription = purchaseGap > 0
        ? `ハイブリッドの支払総額は${yen(purchaseGap)}高い見積もりです。`
        : purchaseGap < 0
          ? `ハイブリッドの支払総額は${yen(-purchaseGap)}低い見積もりです。`
          : '支払総額は同額です。'
      const recovery = fuelOnlyYears === null
        ? '燃料費差だけで追加の購入費を回収する年数は算出しません。'
        : `燃料費差だけで購入差額を割ると約${fuelOnlyYears.toFixed(1)}年です。`
      result.textContent = `年間燃料費：ガソリン車${yen(gasAnnualFuel)}、ハイブリッド車${yen(hybridAnnualFuel)}。${annualDifference}${gapDescription}${recovery} 税・保険・整備・ローン・売却額は別に確認してください。`
    } catch (error) {
      result.textContent = error.message
    }
  })
}
