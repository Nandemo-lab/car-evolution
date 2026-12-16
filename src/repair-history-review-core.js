export function reviewRepairHistory({ advertisement, display, locationNote, vehicleMatch, bodywork }) {
  const tasks = []
  if (advertisement === 'unknown') tasks.push('広告の修復歴欄を保存し、販売店に表示の有無を確認する')
  if (display === 'unknown') tasks.push('店頭表示または販売店の車両状態書面を確認する')
  if (advertisement !== 'unknown' && display !== 'unknown' && advertisement !== display) {
    tasks.push('広告と店頭の有無が異なる理由を、同じ車台番号について書面で確認する')
  }
  if (advertisement === 'yes' || display === 'yes') {
    if (locationNote !== 'yes') tasks.push('修復箇所を記載した書面を受け取り、修正・交換した部位と作業範囲を確認する')
  }
  if (vehicleMatch !== 'yes') tasks.push('表示、状態書面、注文予定車の車台番号が同じ個体か照合する')
  if (bodywork === 'unknown') tasks.push('外板の交換・補修や未修理の損傷は、骨格部位の修復歴表示と分けて現車・記録を確認する')
  if (bodywork === 'yes') tasks.push('外板の補修・交換内容を販売店の書面と現車で確かめ、骨格修復歴の有無を独立に確認する')
  return {
    status: tasks.length ? 'hold' : 'review',
    heading: tasks.length ? '契約前に表示と書面を揃える' : '表示の照合を終えたら、現車と契約条件を確認する',
    tasks: tasks.length ? tasks : [
      '修復歴「無」も事故や外板補修が一度もない証明ではない。点検記録と現車を確認する',
      '修復歴「有」は箇所と修理範囲、現車の状態、保証対象を確認し、価格だけで安全性を判断しない',
    ],
  }
}

function quotedYen(raw, label) {
  if ((typeof raw !== 'number' && typeof raw !== 'string') || !/^\d+$/.test(String(raw).trim())) {
    throw new RangeError(`${label}を1円単位で確認してください。未確認額は0円として扱いません。`)
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > 100000000) throw new RangeError(`${label}は0〜1億円で入力してください。`)
  return value
}

// This is only a cash-timing calculation for the same identified vehicle.
// A seller's direct payment to the repair shop is not a price discount and
// must not be deducted from the purchase quote a second time.
export function repairHistoryPurchaseCash(input) {
  if (input.vehicleMatch !== 'yes') throw new RangeError('同じ車台番号の購入見積と修理見積を照合してから計算してください。')
  const purchase = quotedYen(input.purchaseYen, '購入支払総額')
  const repair = quotedYen(input.separateRepairYen, '支払総額に含まれない確定修理費')
  const seller = quotedYen(input.sellerRepairYen, '販売店が修理店へ直接支払う額')
  const borrowing = quotedYen(input.borrowingYen, '購入日に実行される借入金')
  const cash = quotedYen(input.cashYen, '購入前に使える現金')
  if (purchase === 0 || seller > repair || borrowing > purchase) {
    throw new RangeError('購入支払総額、修理費内の販売店直接負担、購入額以下の借入を確認してください。')
  }
  if (!['purchase', 'later'].includes(input.repairDue)) throw new RangeError('自己負担の修理費を払う時期を選んでください。')
  const repairOwnYen = repair - seller
  const purchaseDayCashNeedYen = purchase - borrowing + (input.repairDue === 'purchase' ? repairOwnYen : 0)
  return {
    repairOwnYen,
    purchaseDayCashNeedYen,
    purchaseDayGapYen: Math.max(0, purchaseDayCashNeedYen - cash),
    laterRepairYen: input.repairDue === 'later' ? repairOwnYen : 0,
    totalGapAfterRepairYen: Math.max(0, purchase + repairOwnYen - borrowing - cash),
  }
}
