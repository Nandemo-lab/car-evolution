import { compareOwnership } from './ownership-comparison-math.js'

const requiredKeys = ['distance', 'fuelPrice', 'gasTotal', 'hybridTotal', 'gasEconomy', 'hybridEconomy', 'holdingYears']
const optionalKeys = ['gasNonFuelAnnual', 'hybridNonFuelAnnual', 'gasResale', 'hybridResale']
const readNumber = (value, missing) => typeof value === 'string' && value.trim() !== '' ? Number(value) : missing
export function ownershipInputFromFields(fields) {
  return Object.fromEntries([
    ...requiredKeys.map(key => [key, readNumber(fields.get(key), NaN)]),
    ...optionalKeys.map(key => [key, readNumber(fields.get(key), null)])
  ])
}

export function formatOwnershipResult(input, { first = 'ガソリン車', second = 'ハイブリッド車' } = {}) {
  const { gasAnnualFuel, hybridAnnualFuel, annualSaving, purchaseGap, fuelOnlyYears,
    holdingYears, gasFuelSubtotal, hybridFuelSubtotal, fuelIncludedGap,
    breakEvenAnnualDistance, adjusted, incompleteOwnershipInputs } = compareOwnership(input)
  const yen = value => `${Math.round(value).toLocaleString('ja-JP')}円`
  const difference = value => Math.round(value) > 0
    ? `${second}が${yen(value)}高い`
    : Math.round(value) < 0
      ? `${second}が${yen(-value)}安い`
      : '円単位の概算では同額'
  const annualDifference = Math.round(annualSaving) === 0
    ? '円単位の概算では年間燃料費は同額です。'
    : annualSaving > 0
      ? `${second}の燃料費が年${yen(annualSaving)}少ない計算です。`
      : `${first}の燃料費が年${yen(-annualSaving)}少ない計算です。`
  const gapDescription = purchaseGap > 0
    ? `${second}の支払総額は${yen(purchaseGap)}高い見積もりです。`
    : purchaseGap < 0
      ? `${second}の支払総額は${yen(-purchaseGap)}低い見積もりです。`
      : '支払総額は同額です。'
  const recovery = fuelOnlyYears === null
    ? (purchaseGap > 0 && annualSaving <= 0
      ? 'この条件では購入差額を燃料費差だけで回収できません。'
      : '燃料費差だけで追加の購入費を回収する年数は算出しません。')
    : `燃料費差だけで購入差額を割ると約${fuelOnlyYears.toFixed(1)}年です。`
  const lines = [
    `年間燃料費：${first}${yen(gasAnnualFuel)}、${second}${yen(hybridAnnualFuel)}。${annualDifference}${gapDescription}${recovery}`,
    `${holdingYears}年間の支払総額＋燃料費：${first}${yen(gasFuelSubtotal)}、${second}${yen(hybridFuelSubtotal)}（${difference(fuelIncludedGap)}）。`
  ]
  if (breakEvenAnnualDistance !== null) {
    lines.push(breakEvenAnnualDistance > 100000
      ? '設定した期間中、燃料費だけで購入費の差を埋めるための年距離は入力範囲（10万km/年）を超えます。'
      : `設定した期間中に燃料費だけで購入費の差を埋める目安：年約${Math.ceil(breakEvenAnnualDistance).toLocaleString('ja-JP')}km（1km単位で切り上げ）。`)
  }
  if (adjusted) {
    lines.push(`入力条件を含めた${holdingYears}年間の実質負担額：${first}${yen(adjusted.gasOwnershipNet)}、${second}${yen(adjusted.hybridOwnershipNet)}（${difference(adjusted.ownershipNetGap)}）。年額費用と売却見込額は入力された仮定です。`)
  } else {
    lines.push(incompleteOwnershipInputs
      ? '年額費用・売却見込額の一部が未入力です。4項目すべてを入力すると実質負担額も比較できます（不明な項目は無理に0円としないでください）。'
      : '上記は購入費と燃料費のみ。税・保険・整備・ローン・売却額を含む実質負担額は追加条件を入力すると比較できます。')
  }
  return lines.join('\n')
}

const bound = new WeakSet()
export function initOwnershipCalculators(root = document) {
  for (const form of root.querySelectorAll('form[data-ownership-calculator]')) {
    if (bound.has(form)) continue
    const result = form.closest('[data-ownership-section]')?.querySelector('[data-ownership-result]')
    if (!result) continue
    bound.add(form)
    const labels = { first: form.dataset.firstLabel, second: form.dataset.secondLabel }
    form.addEventListener('input', () => { result.textContent = '条件を変更しました。計算ボタンで比較を更新してください。' })
    form.addEventListener('submit', event => {
      event.preventDefault()
      if (!form.reportValidity()) return
      try { result.textContent = formatOwnershipResult(ownershipInputFromFields(new FormData(form)), labels) }
      catch (error) { result.textContent = error instanceof RangeError ? error.message : '入力条件を確認し、もう一度計算してください。' }
    })
  }
}
