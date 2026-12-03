const valid = (value, minimum, maximum) => Number.isFinite(Number(value)) && Number(value) >= minimum && Number(value) <= maximum
const supplied = value => value != null && String(value).trim() !== ''

// An engine code, displacement or transmission alone does not establish the
// fuel that should be priced. Require an explicit fuel or hybrid designation.
export const hasConfirmedPricedFuel = powertrain =>
  /ガソリン|レギュラー|ハイオク|無鉛プレミアム|ハイブリッド|HYBRID|e:HEV|e-POWER|e-BOXER/i.test(powertrain || '')

// A premium-fuel grade cannot share one visitor-entered price per litre with
// a grade that does not carry that same confirmed requirement.
export function mixedPremiumFuel(specs) {
  const premium = specs.map(spec => /無鉛プレミアム|ハイオク/i.test(spec?.powertrain || ''))
  return premium.some(Boolean) && premium.some(value => !value)
}

// The pairwise fuel calculator and the shortlist cost planner must agree on
// the same usable official fuel figures. Historic 10・15 figures can still be
// shown as catalog facts, but are not converted into a purchase cost here.
export function fuelCostEligibility(specs) {
  if (!Array.isArray(specs) || specs.length < 2) return '対象仕様を2台以上選んでください。'
  if (specs.some(spec => /プラグイン|plug[\s-]*in|PHEV|PHV|ディーゼル|軽油|電気自動車|BEV/i.test(spec?.powertrain || ''))) {
    return 'プラグイン車・ディーゼル車・電気自動車は、この共通燃料単価による試算の対象外です。'
  }
  if (specs.some(spec => typeof spec?.powertrain !== 'string' || !spec.powertrain.trim())) {
    return '対象仕様の動力方式が確認できません。燃料種を推測して共通の燃料単価を使いません。'
  }
  if (specs.some(spec => !hasConfirmedPricedFuel(spec.powertrain))) {
    return '対象仕様の燃料種が明示されていません。エンジン型式や排気量から推測して共通の燃料単価を使いません。'
  }
  if (mixedPremiumFuel(specs)) {
    return 'プレミアムガソリン指定と他の燃料指定が混在します。共通の燃料単価では費用を比較できません。'
  }
  if (specs.some(spec => !['WLTC', 'JC08'].includes(spec?.fuelEconomy?.cycle) ||
      !Number.isFinite(spec?.fuelEconomy?.kmPerL) || spec.fuelEconomy.kmPerL < 1 || spec.fuelEconomy.kmPerL > 100)) {
    return '対象仕様の公式燃費がWLTCまたはJC08でそろっていません。旧10・15モードや未確認値は、この費用試算に使いません。'
  }
  if (new Set(specs.map(spec => spec.fuelEconomy.cycle)).size > 1) {
    return '燃費測定方式が異なるため、燃料費を直接比較できません。'
  }
  return null
}

export function annualFuelComparison({ distanceKm, yenPerLitre, leftEconomy, rightEconomy, leftPriceYen, rightPriceYen }) {
  if (!valid(distanceKm, 1, 100000) || !valid(yenPerLitre, 1, 1000)) throw new RangeError('年間走行距離と燃料単価を確認してください')
  if (!leftEconomy || !rightEconomy || leftEconomy.cycle !== rightEconomy.cycle ||
      !['WLTC', 'JC08'].includes(leftEconomy.cycle) ||
      !valid(leftEconomy.kmPerL, 1, 100) || !valid(rightEconomy.kmPerL, 1, 100)) {
    throw new RangeError('同一測定方式の公式燃費が2台分必要です')
  }
  const annualYen = economy => Math.round(Number(distanceKm) / economy.kmPerL * Number(yenPerLitre))
  const left = annualYen(leftEconomy), right = annualYen(rightEconomy)
  let recoveryYears = null, recoverySide = null
  const hasPrices = supplied(leftPriceYen) && supplied(rightPriceYen)
  if (supplied(leftPriceYen) !== supplied(rightPriceYen)) throw new RangeError('購入総額は左右両方を入力してください')
  if (hasPrices) {
    if (!valid(leftPriceYen, 0, 100000000) || !valid(rightPriceYen, 0, 100000000) ||
        !Number.isInteger(Number(leftPriceYen)) || !Number.isInteger(Number(rightPriceYen))) throw new RangeError('購入総額を確認してください')
    const premium = Number(leftPriceYen) - Number(rightPriceYen)
    const saving = right - left
    if (premium > 0 && saving > 0) { recoveryYears = premium / saving; recoverySide = 'left' }
    else if (premium < 0 && saving < 0) { recoveryYears = -premium / -saving; recoverySide = 'right' }
  }
  return { cycle: leftEconomy.cycle, leftAnnualYen: left, rightAnnualYen: right,
    differenceYen: Math.abs(left - right), lowerFuelSide: left === right ? null : left < right ? 'left' : 'right',
    recoveryYears, recoverySide }
}
