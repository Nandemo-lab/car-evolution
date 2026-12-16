import './roomy-siblings.css'
import './sale-offer-range.css'
import { compareSaleOfferRange } from './sale-offer-range.js'

const form = document.getElementById('sale-offer-range-form')
const result = document.getElementById('sale-offer-range-result')
const money = n => `${Math.abs(n).toLocaleString('ja-JP')}円`
const balance = n => n < 0 ? `不足${money(n)}` : money(n)

form?.addEventListener('input', () => result.replaceChildren())
form?.addEventListener('change', () => result.replaceChildren())
form?.addEventListener('submit', event => {
  event.preventDefault()
  result.replaceChildren()
  try {
    const values = Object.fromEntries(new FormData(form).entries())
    const comparison = compareSaleOfferRange(values)
    const intro = document.createElement('p')
    intro.textContent = `低い方の査定でも不足しないための追加現金は最大${money(comparison.low.reserveYen)}。査定幅だけで必要な準備額は${money(comparison.reserveRangeYen)}変わります。${comparison.cashFloorYen === undefined ? '' : `入力した手元に残したい現金${money(comparison.cashFloorYen)}を守るには、低い方の査定で追加${money(comparison.low.cashFloorGapYen)}が必要です。査定幅でこの額は${money(comparison.floorGapRangeYen)}変わります。追加現金は前述の不足分を含むため合算しません。`}これは借入を購入日に実行し、旧車残債の先払い${money(comparison.earlyPayoffYen ?? 0)}を購入日までに支払い、売却精算が入力した時期に一度だけ入る仮定です。先払いは一括精算額の内数で、売却後に再び差し引きません。`
    result.append(intro)
    const table = document.createElement('table')
    table.innerHTML = '<thead><tr><th scope="col">確認する段階</th><th scope="col">低い方の査定</th><th scope="col">高い方の査定</th></tr></thead>'
    const body = document.createElement('tbody')
    const rows = [
      ['旧車の残債・売却費用を引いた額', 'netSaleYen', balance],
      ['購入日の現金残高', 'purchaseDayBalanceYen', balance],
      ['購入と売却精算が両方済んだ時点の残高', 'afterSaleBalanceYen', balance],
      ['途中で必要な追加現金', 'reserveYen', money],
    ]
    if (comparison.cashFloorYen !== undefined) rows.push(['確保したい現金を残すための追加現金', 'cashFloorGapYen', money])
    for (const [label, key, format] of rows) {
      const tr = document.createElement('tr')
      const th = document.createElement('th'); th.scope = 'row'; th.textContent = label
      const low = document.createElement('td'); low.textContent = format(comparison.low[key])
      const high = document.createElement('td'); high.textContent = format(comparison.high[key])
      tr.append(th, low, high); body.append(tr)
    }
    table.append(body)
    const scroll = document.createElement('div'); scroll.className = 'table-scroll'; scroll.append(table)
    result.append(scroll)
    const note = document.createElement('p')
    const threshold = comparison.breakEvenOfferYen < 0
      ? '査定0円でも売却精算後の残高は不足しない計算です。'
      : `売却精算後の残高を0円以上にする査定額の境界は${money(comparison.breakEvenOfferYen)}です。`
    const timing = comparison.purchaseDayGapIndependentOfOfferYen > 0
      ? `ただし入金が購入日後のため、査定額が高くても購入日の不足${money(comparison.purchaseDayGapIndependentOfOfferYen)}は解消しません。`
      : ''
    const floor = comparison.cashFloorYen === undefined ? ''
      : `${comparison.floorBreakEvenOfferYen < 0 ? '査定0円でも売却精算後の確保額を満たします。' : `手元に残したい現金を売却精算後も確保する査定額の境界は${money(comparison.floorBreakEvenOfferYen)}です。`}${comparison.purchaseDayFloorGapIndependentOfOfferYen > 0 ? `ただし購入日後の入金なら、その日の確保額に対する不足${money(comparison.purchaseDayFloorGapIndependentOfOfferYen)}は査定額に関係なく残ります。` : ''}確保額は購入前現金の内数で、購入費へ再加算していません。`
    note.textContent = `${threshold}${timing}${floor}査定の有効期限・減額条件、旧車ローンの精算日、次車の支払日が違えば再計算してください。借入の返済・利息、生活費や将来の維持費は含みません。`
    result.append(note)
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : '入力内容を確認してください。'
  }
})
