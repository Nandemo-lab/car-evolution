// Compare written gross offers for the same old car. All amounts are yen.
// The old loan is settled once per alternative, never added to the next car's price.
function quotedYen(value, name) {
  if ((typeof value !== 'number' && typeof value !== 'string') ||
      !/^\d+$/.test(String(value).trim())) {
    throw new RangeError(`${name}を1円単位で入力してください。未確認額は0円として扱いません。`)
  }
  const amount = Number(value)
  if (!Number.isSafeInteger(amount) || amount > 100000000) {
    throw new RangeError(`${name}は0〜1億円で入力してください。`)
  }
  return amount
}

export function compareRepairBeforeSale(input) {
  const asIsOffer = quotedYen(input.asIsOfferYen, '現状の売却査定')
  const repairedOffer = quotedYen(input.repairedOfferYen, '修理後の条件付き査定')
  const repair = quotedYen(input.repairYen, '修理の支払総額')
  const warranty = input.confirmedWarrantyYen === undefined || String(input.confirmedWarrantyYen).trim() === ''
    ? 0 : quotedYen(input.confirmedWarrantyYen, '保証会社が修理店へ直接支払う額')
  if (warranty > repair) throw new RangeError('保証会社の直接支払額が修理見積総額を超えています。')
  const repairOwn = repair - warranty
  const asIsTravel = quotedYen(input.asIsTravelYen, '現状売却案の代替交通費')
  const repairTravel = quotedYen(input.repairTravelYen, '修理案の代替交通費')
  const hasPreSaleCash = input.cashBeforeRepairYen !== undefined && String(input.cashBeforeRepairYen).trim() !== ''
  const preSaleCash = hasPreSaleCash ? quotedYen(input.cashBeforeRepairYen, '修理代を払う前の現金') : null
  const loanSettlement = quotedYen(input.loanSettlementYen, '旧車の残債精算額')
  const purchase = quotedYen(input.purchaseYen, '次の車の支払総額')
  if (purchase === 0) throw new RangeError('次の車の支払総額を見積書で確認してください。')

  const asIsNetYen = asIsOffer - loanSettlement - asIsTravel
  const repairedNetYen = repairedOffer - loanSettlement - repairOwn - repairTravel
  const cashFor = net => Math.max(0, purchase - net)
  return {
    asIsNetYen,
    repairedNetYen,
    differenceYen: repairedNetYen - asIsNetYen,
    breakEvenRepairedOfferYen: asIsOffer + repairOwn + repairTravel - asIsTravel,
    ...(input.confirmedWarrantyYen === undefined || String(input.confirmedWarrantyYen).trim() === '' ? {} : { repairOwnYen: repairOwn }),
    asIsPurchaseCashYen: cashFor(asIsNetYen),
    repairedPurchaseCashYen: cashFor(repairedNetYen),
    asIsSurplusYen: Math.max(0, asIsNetYen - purchase),
    repairedSurplusYen: Math.max(0, repairedNetYen - purchase),
    ...(preSaleCash !== null ? {
      repairBeforeSaleOutYen: repairOwn + repairTravel,
      repairBeforeSaleGapYen: Math.max(0, repairOwn + repairTravel - preSaleCash),
    } : {}),
  }
}
