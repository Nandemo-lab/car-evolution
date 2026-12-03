import { fuelCostEligibility } from './vehicle-running-cost.js'

// Shared test cycle does not by itself make a common yen-per-litre estimate
// sound. In particular, diesel and plug-in vehicles need separate assumptions.
export function candidateFuelNote(specs, commonFuelCycle) {
  if (!commonFuelCycle) return '燃費の測定方式や公表値が揃わないため、燃費の数値だけで順位を付けられません。'
  const reason = fuelCostEligibility(specs)
  if (reason) return `公表燃費は全車${commonFuelCycle}方式ですが、${reason}共通の燃料単価で購入費用の順位を付けられません。`
  return `公表燃費は全車${commonFuelCycle}方式です。実燃費や年間走行距離を入力してから燃料費を比べてください。`
}
