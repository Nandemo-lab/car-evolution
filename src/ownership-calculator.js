import { compareOwnership } from './ownership-comparison-math.js'
import { cleanPlanningState, updatePlanningState } from './vehicle-planning-state.js'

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
    breakEvenAnnualDistance, adjusted, incompleteOwnershipInputs, horizons, mileage } = compareOwnership(input)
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
    const crossover = adjusted.distanceCrossover
    if (crossover) {
      const cheaper = crossover.cheaperAbove === 'first' ? first : second
      lines.push(`年額費用と売却見込額を固定した場合、実質負担が等しくなる年距離の目安：年約${Math.round(crossover.annualKm).toLocaleString('ja-JP')}km。${crossover.annualKm === 100000 ? '入力範囲の上限で同額となる条件です。' : `この距離より長いほど${cheaper}が相対的に有利です。`}`)
    } else if (adjusted.comparisonAcrossRange === 'equal') {
      lines.push('年額費用と売却見込額を固定すると、入力範囲（0〜10万km/年）では走行距離に関係なく同額です。')
    } else {
      const cheaper = adjusted.comparisonAcrossRange === 'first' ? first : second
      lines.push(`年額費用と売却見込額を固定すると、入力範囲（0〜10万km/年）では${cheaper}の実質負担が小さくなります。`)
    }
    lines.push('実際には走行距離で整備費や売却額も変わり得ます。距離条件に合う見積もりへ変更して比較してください。')
  } else {
    lines.push(incompleteOwnershipInputs
      ? '年額費用・売却見込額の一部が未入力です。4項目すべてを入力すると実質負担額も比較できます（不明な項目は無理に0円としないでください）。'
      : '上記は購入費と燃料費のみ。税・保険・整備・ローン・売却額を含む実質負担額は追加条件を入力すると比較できます。')
  }
  lines.push('期間別の支出比較（3・5・7・10年、売却額は含めない）：' +
    (horizons.includeAnnualCosts ? '支払総額・燃料費・入力した年額費用' : '支払総額・燃料費のみ') +
    '。年距離・燃料単価・年額費用を一定と仮定します。')
  for (const row of horizons.rows) lines.push(`${row.years}年：${first}${yen(row.first)}、${second}${yen(row.second)}（${difference(row.gap)}）。`)
  lines.push('売却見込額は保有年数で異なるため、この期間別比較には流用しません。実質負担を比べる場合は各年数の見込額を入力し直してください。')
  lines.push('年間走行距離別の年額試算（購入費・売却額を除く）：' +
    (mileage.includeAnnualCosts ? '燃料費＋入力した燃料以外の年額費用' : '燃料費のみ（未入力の費用は含めない）') +
    '。燃費・燃料単価・入力した年額費用を固定した仮定です。')
  for (const row of mileage.rows) lines.push(`年${row.distance.toLocaleString('ja-JP')}km：${first}${yen(row.first)}、${second}${yen(row.second)}（${difference(row.gap)}）。`)
  lines.push('距離によって整備費等も変わるため、各距離の実際の見積もりで再計算してください。')
  return lines.join('\n')
}

const bound = new WeakSet()
// Report at most one successful calculation of each scope per mounted form.
// Free-text, purchase figures, running costs, mileage and resale never leave the form.
export function ownershipUsageReporter(track = () => {}) {
  const seen = new Set()
  return input => {
    const scope = optionalKeys.every(key => input[key] != null) ? 'full-assumptions' : 'fuel-only'
    if (seen.has(scope)) return
    seen.add(scope)
    track('use_ownership_calculator', { calculation_scope: scope })
  }
}
// The cross-car planner requires at least 1 km/year, and only these two
// usage assumptions are portable between unrelated grades. No quotes, resale,
// other financial values or individual fuel-economy estimates are carried over.
export function handoffOwnershipUsage(fields, storage) {
  const patch = cleanPlanningState({ distanceKm: fields.get('distance'), yenPerLitre: fields.get('fuelPrice') })
  if (Object.keys(patch).length !== 2) return { ok: false, reason: '年間走行距離（1～100,000km）と燃料単価（1～1,000円/L）を入力してください。' }
  if (!updatePlanningState(patch, storage)) return { ok: false, reason: 'このタブでは条件を引き継げません。比較ページで再入力してください。' }
  return { ok: true }
}
function mountSharedUsageHandoff(form, result) {
  const doc = form.ownerDocument
  const view = doc?.defaultView
  if (!view) return
  const box = doc.createElement('p')
  const button = doc.createElement('button')
  button.type = 'button'
  button.textContent = '走行距離・燃料単価を引き継いで別の車種と比較'
  const note = doc.createElement('span')
  note.textContent = ' 最大3台の確認済み仕様を比較できます。この2条件だけを同じタブへ渡し、見積・売却額は車種ごとに入力します。'
  const status = doc.createElement('span')
  status.setAttribute('role','status')
  const direct = doc.createElement('a')
  direct.href = '/choose-two-vehicles.html#buyer-planning'
  direct.textContent = ' 条件を引き継がずに比較する'
  box.append(button,note,status,direct)
  result.after(box)
  button.addEventListener('click', () => {
    let storage
    try { storage = view.sessionStorage } catch { storage = null }
    const outcome = handoffOwnershipUsage(new FormData(form), storage)
    if (!outcome.ok) { status.textContent = ' '+outcome.reason; return }
    view.location.assign('/choose-two-vehicles.html#buyer-planning')
  })
}

export function initOwnershipCalculators(root = document, track = () => {}) {
  for (const form of root.querySelectorAll('form[data-ownership-calculator]')) {
    if (bound.has(form)) continue
    const result = form.closest('[data-ownership-section]')?.querySelector('[data-ownership-result]')
    if (!result) continue
    bound.add(form)
    const labels = { first: form.dataset.firstLabel, second: form.dataset.secondLabel }
    const reportUsage = ownershipUsageReporter(track)
    mountSharedUsageHandoff(form, result)
    form.addEventListener('input', () => { result.textContent = '条件を変更しました。計算ボタンで比較を更新してください。' })
    form.addEventListener('submit', event => {
      event.preventDefault()
      if (!form.reportValidity()) return
      try {
        const input = ownershipInputFromFields(new FormData(form))
        result.textContent = formatOwnershipResult(input, labels)
        try { reportUsage(input) } catch { /* analytics must never break the result */ }
      }
      catch (error) { result.textContent = error instanceof RangeError ? error.message : '入力条件を確認し、もう一度計算してください。' }
    })
  }
}

