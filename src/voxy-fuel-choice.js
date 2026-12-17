import './voxy-fuel-choice.css'
import { compareVoxyOwnership } from './voxy-fuel-choice-math.js'

const form = typeof document !== 'undefined' && document.querySelector('#voxy-fuel-choice-form')
if (form) {
  const result = document.querySelector('#voxy-fuel-choice-result')
  const yen = value => `${Math.round(value).toLocaleString('ja-JP')}円`
  const difference = value => Math.round(value) > 0
    ? `ハイブリッドが${yen(value)}高い`
    : Math.round(value) < 0
      ? `ハイブリッドが${yen(-value)}安い`
      : '円単位の概算では同額'
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (!form.reportValidity()) return
    const fields = new FormData(form)
    try {
      const optionalKeys = new Set(['gasNonFuelAnnual', 'hybridNonFuelAnnual', 'gasResale', 'hybridResale'])
      const input = Object.fromEntries([...fields].map(([key, value]) => [
        key, value === '' ? (optionalKeys.has(key) ? null : NaN) : Number(value)
      ]))
      const { gasAnnualFuel, hybridAnnualFuel, annualSaving, purchaseGap, fuelOnlyYears,
        holdingYears, gasFuelSubtotal, hybridFuelSubtotal, fuelIncludedGap,
        breakEvenAnnualDistance, adjusted, incompleteOwnershipInputs } = compareVoxyOwnership(input)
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
      const lines = [
        `年間燃料費：ガソリン車${yen(gasAnnualFuel)}、ハイブリッド車${yen(hybridAnnualFuel)}。${annualDifference}${gapDescription}${recovery}`,
        `${holdingYears}年間の支払総額＋燃料費：ガソリン車${yen(gasFuelSubtotal)}、ハイブリッド車${yen(hybridFuelSubtotal)}（${difference(fuelIncludedGap)}）。`
      ]
      if (breakEvenAnnualDistance !== null) {
        lines.push(breakEvenAnnualDistance > 100000
          ? '設定した期間中、燃料費だけで購入費の差を埋めるための年距離は入力範囲（10万km/年）を超えます。'
          : `設定した期間中に燃料費だけで購入費の差を埋める目安：年約${Math.ceil(breakEvenAnnualDistance).toLocaleString('ja-JP')}km（1km単位で切り上げ）。`)
      }
      if (adjusted) {
        lines.push(`入力条件を含めた${holdingYears}年間の実質負担額：ガソリン車${yen(adjusted.gasOwnershipNet)}、ハイブリッド車${yen(adjusted.hybridOwnershipNet)}（${difference(adjusted.ownershipNetGap)}）。年額費用と売却見込額は入力された仮定です。`)
      } else {
        lines.push(incompleteOwnershipInputs
          ? '年額費用・売却見込額の一部が未入力です。4項目すべてを入力すると実質負担額も比較できます（不明な項目は無理に0円としないでください）。'
          : '上記は購入費と燃料費のみ。税・保険・整備・ローン・売却額を含む実質負担額は追加条件を入力すると比較できます。')
      }
      result.textContent = lines.join('\n')
    } catch (error) {
      result.textContent = error.message
    }
  })
}
