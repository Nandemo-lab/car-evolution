import { compareNegativeEquityRoutes } from './negative-equity-routes.js'
import { bindResultFreshness } from './calculation-freshness.js'

const form = document.getElementById('negative-equity-routes-form')
const result = document.getElementById('negative-equity-routes-result')
if (form && result) {
  bindResultFreshness(form, result, '見積額や精算日が変わりました。再計算してください。')
  const money = amount => `${Math.abs(amount).toLocaleString('ja-JP')}円`
  const signed = amount => amount < 0 ? `不足${money(amount)}` : `${money(amount)}残る`
  const netCost = amount => amount < 0 ? `売却手取りが購入額を${money(amount)}上回る` : `${money(amount)}負担`
  form.addEventListener('submit', event => {
    event.preventDefault()
    result.replaceChildren()
    try {
      const comparison = compareNegativeEquityRoutes(Object.fromEntries(new FormData(form).entries()))
      const lead = document.createElement('p')
      const winner = comparison.lowerFinalCost === 'same' ? '最終負担は同額' :
        `${comparison.lowerFinalCost === 'trade' ? '下取り' : '別売却'}が${money(comparison.finalCostDifferenceYen)}少ない`
      lead.textContent = `入力した書面上の最終負担は${winner}計算です。新しい借入は購入日の現金不足を変えますが、返済元金なので最終負担から控除しません。`
      const scroll = document.createElement('div')
      scroll.className = 'table-scroll'
      const table = document.createElement('table')
      const thead = document.createElement('thead')
      const head = document.createElement('tr')
      for (const label of ['確認する金額', '下取り', '別売却']) {
        const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; head.append(th)
      }
      thead.append(head); table.append(thead)
      const tbody = document.createElement('tbody')
      for (const [label, key, format] of [
        ['査定から残債と費用を引いた額', 'netSaleYen', signed],
        ['旧車精算後の購入最終負担', 'finalNetCostYen', netCost],
        ['購入日に実行した新しい借入額', 'borrowedYen', money],
        ['購入日の現金残高', 'purchaseDayBalanceYen', signed],
        ['売却精算後の現金残高', 'afterSaleBalanceYen', signed],
        ['途中で別に必要な現金', 'extraCashNeededYen', money],
      ]) {
        const tr = document.createElement('tr')
        const th = document.createElement('th'); th.scope = 'row'; th.textContent = label; tr.append(th)
        for (const route of [comparison.trade, comparison.separate]) {
          const td = document.createElement('td'); td.textContent = format(route[key]); tr.append(td)
        }
        tbody.append(tr)
      }
      table.append(tbody); scroll.append(table)
      const note = document.createElement('p')
      note.textContent = `別売却の精算は購入日${comparison.receiptTiming === 'before' ? 'より前' : 'より後'}として計算。現金残高は入力した新しい借入金を含むため借入残高を表しません。旧車の精算額は各売却日に借入先へ確認した額を使い、残債精算を購入見積にも計上していないか照合してください。利息、税・保険、未確定の減額とつなぎ費用は含みません。`
      result.append(lead, scroll, note)
    } catch (error) {
      result.textContent = error instanceof RangeError ? error.message : '入力内容を確認してください。'
    }
  })
}
