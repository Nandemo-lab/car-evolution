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

/** Compare premium + own repair cost over the entire one-covered-repair range.
 * The function assumes the same coverage and repair within policy limits.
 * No accident likelihood, later premiums or recommendation is inferred.
 */
export function insuranceRepairThreshold({ premiumAYen, deductibleAYen, premiumBYen, deductibleBYen }) {
  const pa = yen(premiumAYen, 'Aの年間保険料')
  const da = yen(deductibleAYen, 'Aの1回目免責金額')
  const pb = yen(premiumBYen, 'Bの年間保険料')
  const db = yen(deductibleBYen, 'Bの1回目免責金額')
  const first = pa - pb
  const last = first + da - db
  const low = Math.min(da, db), high = Math.max(da, db)
  const lower = difference => difference < 0 ? 'A' : 'B'
  if (first === 0 && last === 0) return { kind: 'all-equal' }
  if (first === 0) return { kind: 'equal-through', repairYen: low, lowerAfter: lower(last) }
  if (last === 0) return { kind: 'equal-from', repairYen: high, lowerBefore: lower(first) }
  if (Math.sign(first) !== Math.sign(last)) return {
    kind: 'switch', repairYen: low + Math.abs(first),
    lowerBefore: lower(first), lowerAfter: lower(last),
  }
  return { kind: 'no-switch', lower: lower(first) }
}
