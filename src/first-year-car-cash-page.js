import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './first-year-car-cash.css'
import { firstYearCarCash, compareSaleReceiptMonths } from './first-year-car-cash.js'
import { trackEvent } from './analytics.js'

const form = document.getElementById('first-year-car-cash-form')
const result = document.getElementById('first-year-car-cash-result')
const fmt = value => `${value.toLocaleString('ja-JP')}円`
form?.addEventListener('input', () => result.replaceChildren())
form?.addEventListener('submit', event => {
  event.preventDefault()
  result.replaceChildren()
  try {
    const input = Object.fromEntries(new FormData(form).entries())
    input.events = [...form.querySelectorAll('[data-one-off]')].map(row => ({
      name: row.querySelector('legend').textContent,
      month: row.querySelector('[data-month]').value,
      amountYen: row.querySelector('[data-amount]').value,
    }))
    const cash = firstYearCarCash(input)
    const summary = document.createElement('p')
    summary.textContent = `購入日の不足は${fmt(cash.purchaseDayGapYen)}。12か月を通して現金が足りなくなる時期は${cash.tightestMonth === 0 ? '購入日' : `${cash.tightestMonth}か月目`}で、購入前に用意する現金の追加額は最大${fmt(cash.additionalReserveYen)}です。これは入力した費用と入金月を前提にした必要額です。`
    result.append(summary)
    if (cash.cashFloorYen !== undefined) {
      const floor = document.createElement('p')
      floor.textContent = `購入前現金に含めた手元資金${fmt(cash.cashFloorYen)}を12か月保つには、最も厳しい${cash.tightestMonth === 0 ? '購入日' : `${cash.tightestMonth}か月目`}に追加${fmt(cash.cashFloorGapYen)}が必要です。この額は上の不足分を含むため合算しません。確保額を購入費や入金へ加算していません。`
      result.append(floor)
    }
    let comparison
    if (input.alternativeProceedsMonth !== '') {
      comparison = compareSaleReceiptMonths(input, input.alternativeProceedsMonth)
      const alternative = comparison.alternative
      const difference = comparison.reserveDifferenceYen
      const comparisonSummary = document.createElement('p')
      const chosenMonth = input.alternativeProceedsMonth === '0' ? '購入日まで' : `${input.alternativeProceedsMonth}か月目`
      const effect = difference === 0 ? '必要な追加現金は変わりません' :
        difference > 0 ? `必要な追加現金が${fmt(difference)}増えます` : `必要な追加現金が${fmt(-difference)}減ります`
      const tightest = alternative.tightestMonth === 0 ? '購入日' : `${alternative.tightestMonth}か月目`
      comparisonSummary.textContent = `同じ売却手取りを${chosenMonth}に受け取る場合、購入日の不足は${fmt(alternative.purchaseDayGapYen)}、12か月の最大追加現金は${fmt(alternative.additionalReserveYen)}（${tightest}）です。入金月だけを変えると${effect}。12か月末の残高差は${fmt(comparison.yearEndDifferenceYen)}です。費用や売却額は変更していません。`
      result.append(comparisonSummary)
      if (cash.cashFloorYen !== undefined) {
        const floorComparison = document.createElement('p')
        const delta = comparison.cashFloorGapDifferenceYen
        floorComparison.textContent = `手元資金${fmt(cash.cashFloorYen)}の下限を守るための追加額は、比較する入金月では${fmt(alternative.cashFloorGapYen)}です。入金月だけを変えると${delta === 0 ? '変わりません' : delta > 0 ? `${fmt(delta)}増えます` : `${fmt(-delta)}減ります`}。売却手取りを2回受け取る計算ではありません。`
        result.append(floorComparison)
      }
    }
    const scroll = document.createElement('div'); scroll.className = 'table-scroll'
    const table = document.createElement('table')
    const head = document.createElement('thead'); head.innerHTML = `<tr><th scope="col">時点</th><th scope="col">入金</th><th scope="col">支払</th><th scope="col">現金残高</th>${comparison ? '<th scope="col">比較する入金月の残高</th>' : ''}<th scope="col">一時費用</th></tr>`
    table.append(head)
    const body = document.createElement('tbody')
    for (const row of cash.rows) {
      const tr = document.createElement('tr')
      const alternateBalance = comparison?.alternative.rows[row.month].balanceYen
      const cells = [row.month === 0 ? '購入日' : `${row.month}か月目`, fmt(row.inYen), fmt(row.outYen), row.balanceYen < 0 ? `不足${fmt(-row.balanceYen)}` : fmt(row.balanceYen), ...(comparison ? [alternateBalance < 0 ? `不足${fmt(-alternateBalance)}` : fmt(alternateBalance)] : []), row.events.map(x => `${x.name} ${fmt(x.amountYen)}`).join('、') || '―']
      for (const [i, value] of cells.entries()) {
        const cell = document.createElement(i === 0 ? 'th' : 'td')
        if (i === 0) cell.scope = 'row'
        cell.textContent = value
        tr.append(cell)
      }
      body.append(tr)
    }
    table.append(body); scroll.append(table); result.append(scroll)
    const note = document.createElement('p')
    note.textContent = '残高がマイナスの行はその月までに現金を補う必要があります。税、保険、車検、タイヤ交換、旧車の残債精算不足の未入力分、生活費、借入時手数料、想定外の修理は含みません。実際の請求月と金額が分かったら入力し直してください。入力値は保存・送信しません。'
    result.append(note)
    trackEvent('calculate_first_year_car_cash', { comparison_used: input.alternativeProceedsMonth !== '' })
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : '入力内容を確認してください。'
  }
})
