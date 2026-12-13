// All amounts are yen. The caller supplies only amounts and dates confirmed in
// quotes or household records; the calculator never inserts tax or repair rates.
function yen(value, name) {
  if (value === '' || value == null || !/^\d+$/.test(String(value))) throw new RangeError(`${name}を1円単位で入力してください。`)
  const amount = Number(value)
  if (!Number.isSafeInteger(amount) || amount > 100000000) throw new RangeError(`${name}は0〜1億円で入力してください。`)
  return amount
}

function month(value, name, zero = false) {
  if (!/^\d+$/.test(String(value))) throw new RangeError(`${name}の月を選んでください。`)
  const n = Number(value)
  if (!Number.isInteger(n) || n < (zero ? 0 : 1) || n > 12) throw new RangeError(`${name}の月は${zero ? '0' : '1'}〜12から選んでください。`)
  return n
}

export function firstYearCarCash(input) {
  const purchase = yen(input.purchaseYen, '購入日の支払額')
  const borrowing = yen(input.borrowingYen, '購入日に実行される借入金')
  const cash = yen(input.cashYen, '購入前に使える現金')
  const hasCashFloor = input.cashFloorYen != null && String(input.cashFloorYen).trim() !== ''
  const cashFloor = hasCashFloor ? yen(input.cashFloorYen, '12か月維持したい現金の下限') : null
  if (cashFloor !== null && cashFloor > cash) {
    throw new RangeError('現金の下限は購入前現金の内数で入力してください。重ねて入金へ加算しません。')
  }
  const proceeds = yen(input.proceedsYen, '現在の車の売却手取り')
  const proceedsMonth = month(input.proceedsMonth, '売却手取りの入金', true)
  const hasSettlementAmount = input.oldCarSettlementYen != null && String(input.oldCarSettlementYen).trim() !== ''
  const hasSettlementMonth = input.oldCarSettlementMonth != null && String(input.oldCarSettlementMonth).trim() !== ''
  if (hasSettlementAmount !== hasSettlementMonth) {
    throw new RangeError('旧車の残債精算不足額と支払月を両方入力してください。')
  }
  const oldCarSettlement = hasSettlementAmount ? yen(input.oldCarSettlementYen, '旧車の残債精算不足') : 0
  const oldCarSettlementMonth = hasSettlementMonth ? month(input.oldCarSettlementMonth, '旧車の残債精算不足の支払', true) : null
  if (oldCarSettlement > 0 && proceeds > 0) {
    throw new RangeError('同じ旧車で売却手取りと残債精算不足は同時に発生しません。実際の精算明細に沿って片方を0円にしてください。')
  }
  const monthlyAvailable = yen(input.monthlyAvailableYen, '毎月車に使える現金')
  const loan = yen(input.monthlyLoanYen, '毎月のローン返済')
  const running = yen(input.monthlyRunningYen, '毎月の燃料・駐車等')
  if (borrowing > purchase) throw new RangeError('借入実行額が購入日の支払額を超えています。別途受け取る現金は購入前の現金欄で確認してください。')
  if (input.events?.length > 12) throw new RangeError('一時費用は12件以内で入力してください。')
  const expenses = Array.from({ length: 13 }, () => [])
  if (oldCarSettlementMonth !== null) {
    expenses[oldCarSettlementMonth].push({ name: '旧車の残債精算不足', amountYen: oldCarSettlement })
  }
  for (const item of input.events || []) {
    // Blank date and amount means a deliberately omitted, unconfirmed event.
    if ((item.month === '' || item.month == null) && (item.amountYen === '' || item.amountYen == null)) continue
    const due = month(item.month, item.name || '一時費用', true)
    const amount = yen(item.amountYen, item.name || '一時費用')
    expenses[due].push({ name: String(item.name || '一時費用'), amountYen: amount })
  }
  const purchaseDayOut = purchase + expenses[0].reduce((sum, item) => sum + item.amountYen, 0)
  let balance = cash + borrowing - purchaseDayOut + (proceedsMonth === 0 ? proceeds : 0)
  const rows = [{ month: 0, balanceYen: balance, outYen: purchaseDayOut, inYen: borrowing + (proceedsMonth === 0 ? proceeds : 0), events: expenses[0] }]
  let lowest = balance
  let lowestMonth = 0
  for (let i = 1; i <= 12; i++) {
    const out = loan + running + expenses[i].reduce((sum, item) => sum + item.amountYen, 0)
    const incoming = monthlyAvailable + (proceedsMonth === i ? proceeds : 0)
    balance += incoming - out
    rows.push({ month: i, balanceYen: balance, outYen: out, inYen: incoming, events: expenses[i] })
    if (balance < lowest) { lowest = balance; lowestMonth = i }
  }
  return {
    rows,
    purchaseDayGapYen: Math.max(0, -rows[0].balanceYen),
    additionalReserveYen: Math.max(0, -lowest),
    ...(cashFloor !== null ? { cashFloorYen: cashFloor, cashFloorGapYen: Math.max(0, cashFloor - lowest) } : {}),
    tightestMonth: lowestMonth,
    yearEndYen: balance,
  }
}

// Keep every quote and expense identical; change only the month in which
// the confirmed net proceeds are available. This isolates the liquidity
// effect from the final cost and avoids adding sale proceeds twice.
export function compareSaleReceiptMonths(input, alternativeMonth) {
  const original = firstYearCarCash(input)
  const selectedMonth = month(alternativeMonth, '比較する売却手取りの入金', true)
  const alternative = firstYearCarCash({ ...input, proceedsMonth: String(selectedMonth) })
  return {
    original,
    alternative,
    reserveDifferenceYen: alternative.additionalReserveYen - original.additionalReserveYen,
    ...(original.cashFloorYen !== undefined ? {
      cashFloorGapDifferenceYen: alternative.cashFloorGapYen - original.cashFloorGapYen,
    } : {}),
    purchaseDayGapDifferenceYen: alternative.purchaseDayGapYen - original.purchaseDayGapYen,
    // Proceeds arriving after month 12 are deliberately not supported; the
    // same amount must appear exactly once in both twelve-month timelines.
    yearEndDifferenceYen: alternative.yearEndYen - original.yearEndYen,
  }
}
