import './used-offer-compare.css'
import { compareRepairWarrantyQuotes, secondCarCashPaths, inspectionSaleCashPaths, compareKeepOrReplace } from './existing-cash-decisions.js'

const format = amount => `${Math.abs(amount).toLocaleString('ja-JP')}円`
const signed = amount => amount < 0 ? `不足 ${format(amount)}` : `残り ${format(amount)}`
const netCashLabel = amount => amount === 0 ? '差引0円' : amount < 0 ? `受取超過 ${format(amount)}` : `支払超過 ${format(amount)}`
const tableNumber = amount => amount < 0 ? `−${Math.abs(amount).toLocaleString('ja-JP')}` : amount.toLocaleString('ja-JP')
const result = {
  'used-car-estimate-repair-warranty-total': values => {
    const { a, b, differenceYen } = compareRepairWarrantyQuotes(values)
    return `A 納車時 ${format(a.dueYen)}、B 納車時 ${format(b.dueYen)}。${differenceYen === 0 ? '支払額は同額' : `${differenceYen > 0 ? 'A' : 'B'}が${format(differenceYen)}高い`}。保証範囲や実車状態は金額差と別に確認してください。`
  },
  'second-car-household-first-year-overlapping-cost': (values, cash = secondCarCashPaths(values)) => {
    const missing = [cash.newRunningMonthlyYen === null ? '追加車の月額維持費' : null, cash.newInitialCashYen === null ? '追加車の初回現金支払' : null].filter(Boolean)
    const coverage = missing.length ? `未入力の${missing.join('・')}は未計上。総支払額ではありません。` : '追加車の月額維持費と初回現金支払を入力どおり含めています。'
    const saleOverlap = cash.saleOverlapMonths ? `売る案で重なる${cash.saleOverlapMonths}か月の月額予算は最大 ${format(cash.overlapMonthlyYen)}。` : 'すぐ売る案では2台保有期間は0か月です。'
    const peak = cash.cashCalendar.sell
    const peakLabel = peak.highestCumulativeNetOutflowYen === 0 ? 'この入力で月末時点の累積差引支払はプラスになりません' : `売る案の月末時点の累積差引支払は${peak.highestMonth === 0 ? '購入時' : peak.highestMonth+'か月目'}に最大 ${format(peak.highestCumulativeNetOutflowYen)}`
    const stressMonth = peak.highestBeforeReceiptMonth === 0 ? '購入時' : peak.highestBeforeReceiptMonth+'か月目'
    const stressExtra = peak.highestBeforeReceiptYen - peak.highestCumulativeNetOutflowYen
    const stressLabel = `売却入金をその月の支払後に置いた場合、入力項目だけの累積支払の最大値は${stressMonth}に ${format(peak.highestBeforeReceiptYen)}（月末差引の最大値との差 ${format(stressExtra)}）。給料、預金残高、未入力費用は含まず、必要な手元資金の保証ではありません。`
    const monthLabel = month => month === 0 ? '購入時' : `${month}か月目`
    const funding = cash.fundingScenario
    const fundingSide = side => side.largestGapYen > 0
      ? `${monthLabel(side.firstGapMonth)}から不足（最大 ${format(side.largestGapYen)}、${monthLabel(side.largestGapMonth)}）`
      : '入力範囲内に不足を示す月なし'
    const fundingLabel = funding === null
      ? '車用に確保する初期現金と毎月末の追加現金の両方を入力すると不足月を別に試算できます。'
      : `入力資金の試算（各月の支払後に売却金・月末追加現金を受取る前提）：残す案 ${fundingSide(funding.keep)}、売る案 ${fundingSide(funding.sell)}。12か月目末の差引残額は残す案 ${signed(funding.keep.endBalanceYen)}、売る案 ${signed(funding.sell.endBalanceYen)}。${!funding.costInputsComplete?'未入力費用があるため暫定値で、資金が足りると判定できません。':''}${funding.receiptMonthAssumed?'入金月も未確認の仮定です。':''}家計全体の資金計画や返済可能性は判定せず、実際の支払日・入金日を確認してください。`
    const sale = peak.rows[cash.saleOverlapMonths]
    // Show payoff and incoming proceeds separately; same-month offsets are
    // not a claim that the money is available before settlement.
    const receiptTiming = cash.saleReceiptAfterMonths === 0 ? '購入時' : `${cash.saleReceiptAfterMonths}か月目`
    const receiptNote = cash.receiptMonthAssumed ? '（空欄のため売却月と同月と仮定、実際の入金日は未確認）' : '（入力された予定月）'
    const deferred = cash.saleReceiptAfterMonths > 12 ? `初年度に入らない売却代金 ${format(cash.deferredSaleReceiptYen)}は初年度差引額から除きます。` : ''
    const saleTiming = `売却月は残債清算 ${format(sale.salePayoffYen)}、売却入金予定は${receiptTiming}${receiptNote}。${deferred}支払日が入金日より先なら別の資金が必要です。`
    return `初年度の月額予算と既知の支払・入金：旧車を12か月残す案の支払 ${format(cash.keepOutflowYen)}。旧車を指定月に売る案は売却清算前の支払 ${format(cash.sellBeforeSettlementYen)}、取引全体の売却金と残債清算の差 ${netCashLabel(cash.settlementCashYen)}、初年度入金 ${format(cash.saleReceiptInYearYen)}、初年度差引の現金支払 ${netCashLabel(cash.sellNetCashYen)}。旧車を残す案の月額予算は最大 ${format(cash.overlapMonthlyYen)}。${saleOverlap}${cash.postSaleMonthlyYen !== null ? `売却後は月額 ${format(cash.postSaleMonthlyYen)}。` : ''}${coverage} ${peakLabel}。${stressLabel}${fundingLabel}${saleTiming} 月末の差引額は月内の必要資金を保証しません。実際の保険料等の支払日は異なります。旧車を残す案では車の残存価値を含めず、総保有費の優劣は判定しません。`
  },
  'inspection-before-replacement-repair-or-sell': values => {
    const cash = inspectionSaleCashPaths(values)
    return `車検前に売る案：売却金から代替交通 ${format(cash.earlierTransitYen)}を引き ${signed(cash.earlyNetCashYen)}。車検後に売る案：車検と使用中の維持費 ${format(cash.laterHoldingYen)}を引き ${signed(cash.laterNetCashYen)}。受取時期が異なるため、将来の査定保証と納車日を照合してください。`
  },
  'inspection-before-replacement-repair-or-sell-horizon': values => {
    const comparison = compareKeepOrReplace(values)
    const f = n => n < 0 ? `−${format(n)}` : format(n)
    const side = s => `価値減少 ${f(s.valueChangeYen)}＋維持費 ${format(s.recurringYen)}＋一時費用 ${format(s.oneOffYen)}＋利息等 ${format(s.financingYen)}＝${f(s.totalYen)}`
    const difference = comparison.differenceYen === 0 ? '費用は同額' : `${comparison.differenceYen > 0 ? '現車継続' : '買替'}の入力上の費用が${format(comparison.differenceYen)}少ない`
    const threshold = comparison.keepOneOffBreakEvenYen < 0 ?
      '他の条件が固定なら、現車の追加車検・修理等が0円の場合も買替の費用が少なくなる入力です。' :
      `他の条件を固定した現車の一時費用の境目は${format(comparison.keepOneOffBreakEvenYen)}（その額で同額）。`
    return `${comparison.years}年の比較。現車継続：${side(comparison.keep)}。買替：${side(comparison.replace)}。${difference}。${threshold} 売却・維持費は入力仮定です。必要な整備の省略やローン返済可能性を判定しません。`
  },
}
// Present the exact calendar produced by the common decision model.
function renderCashCalendar(calendar, cash) {
  const body = calendar.querySelector('[data-cash-calendar-rows]')
  const note = calendar.querySelector('[data-cash-calendar-note]')
  if (!body || !note) return
  const { keep, sell } = cash.cashCalendar
  const rows = sell.rows.map((r, index) => {
    const row = document.createElement('tr')
    const heading = document.createElement('th')
    heading.scope = 'row'
    heading.textContent = r.month === 0 ? '購入時' : r.month + 'か月目'
    row.append(heading)
    for (const number of [keep.rows[index].netOutflowYen, r.newCashYen + r.oldCashYen, r.salePayoffYen, r.saleReceiptYen, r.netOutflowYen, r.cumulativeNetOutflowYen]) {
      const cell = document.createElement('td')
      cell.textContent = tableNumber(number)
      row.append(cell)
    }
    return row
  })
  const missing = [cash.newRunningMonthlyYen === null ? '追加車の月額維持費' : null, cash.newInitialCashYen === null ? '追加車の初回現金支払' : null].filter(Boolean)
  note.textContent = '月平均・月末差引の試算であり、マイナスは受取超過を表します。' +
    (missing.length ? '未入力の' + missing.join('・') + 'は未計上です。' : '') +
    (cash.receiptMonthAssumed ? '売却入金は売却月と同月という仮定です。' : '') +
    (cash.deferredSaleReceiptYen > 0 ? '初年度後の売却入金 ' + format(cash.deferredSaleReceiptYen) + ' は表に含みません。' : '')
  body.replaceChildren(...rows)
  calendar.hidden = false
}
for (const root of document.querySelectorAll('[data-existing-cash-decision]')) {
  const form = root.querySelector('form')
  const output = root.querySelector('[role="status"]')
  if (!form || !output || !result[root.dataset.existingCashDecision]) continue
  const cashCalendar = root.dataset.existingCashDecision === 'second-car-household-first-year-overlapping-cost' ? root.querySelector('[data-cash-calendar]') : null
  const clearCalendar = () => {
    if (!cashCalendar || typeof cashCalendar.querySelector !== 'function') return
    cashCalendar.hidden = true
    cashCalendar.querySelector('[data-cash-calendar-rows]')?.replaceChildren()
  }
  if (['inspection-before-replacement-repair-or-sell-horizon','second-car-household-first-year-overlapping-cost'].includes(root.dataset.existingCashDecision)) {
    form.addEventListener('input', () => { clearCalendar(); output.textContent = '入力を変更しました。再計算してください。' })
  }
  form.addEventListener('submit', event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    clearCalendar()
    try {
      if (root.dataset.existingCashDecision === 'second-car-household-first-year-overlapping-cost') {
        const cash = secondCarCashPaths(values)
        output.textContent = result[root.dataset.existingCashDecision](values, cash)
        if (cashCalendar && typeof cashCalendar.querySelector === 'function') renderCashCalendar(cashCalendar, cash)
      } else output.textContent = result[root.dataset.existingCashDecision](values)
    }
    catch (error) { clearCalendar(); output.textContent = error instanceof RangeError ? error.message : '計算できません。入力を確認してください。' }
  })
}


