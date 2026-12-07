// Compare two written quotes for the same covered first vehicle-damage claim.
// It deliberately does not estimate accident probability or future premiums.
function yen(raw, label) {
  if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).trim() === '') {
    throw new RangeError(`${label}を入力してください`)
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < 0 || value > 100000000) {
    throw new RangeError(`${label}を0〜1億円の整数で入力してください`)
  }
  return value
}

export function compareInsuranceDeductibles({ premiumAYen, deductibleAYen, premiumBYen, deductibleBYen, repairYen, repairCashYen }) {
  const repair = yen(repairYen, '対象となる修理費')
  const a = { premiumYen: yen(premiumAYen, 'Aの年間保険料'), deductibleYen: yen(deductibleAYen, 'Aの1回目免責金額') }
  const b = { premiumYen: yen(premiumBYen, 'Bの年間保険料'), deductibleYen: yen(deductibleBYen, 'Bの1回目免責金額') }
  const scenario = quote => ({
    noClaimYen: quote.premiumYen,
    ownRepairYen: Math.min(repair, quote.deductibleYen),
    firstCoveredRepairYen: quote.premiumYen + Math.min(repair, quote.deductibleYen),
  })
  const caseA = scenario(a)
  const caseB = scenario(b)
  const cash = repairCashYen === undefined || String(repairCashYen).trim() === '' ? null : yen(repairCashYen, '修理時に使える現金')
  return { repairYen: repair, a: caseA, b: caseB,
    noClaimDifferenceYen: caseA.noClaimYen - caseB.noClaimYen,
    firstCoveredRepairDifferenceYen: caseA.firstCoveredRepairYen - caseB.firstCoveredRepairYen,
    ...(cash === null ? {} : {
      repairCashYen: cash,
      aRepairCashGapYen: Math.max(0, caseA.ownRepairYen - cash),
      bRepairCashGapYen: Math.max(0, caseB.ownRepairYen - cash),
    }),
  }
}
