function integer(raw, label, min, max) {
  if (typeof raw !== 'string' && typeof raw !== 'number' || String(raw).trim() === '') throw new RangeError(`${label}を入力してください`)
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new RangeError(`${label}は${min}〜${max}の整数で入力してください`)
  return value
}

// This is a mileage pacing illustration, not a prediction of repair claims.
// Time and distance are both measured from the warranty's actual start.
export function warrantyWindow({ startKm, annualKm, durationMonths, limitKm, ownershipMonths }) {
  const start = integer(startKm, '保証始期の走行距離', 0, 1000000)
  const annual = integer(annualKm, '予定年間走行距離', 1, 100000)
  const months = integer(durationMonths, '保証月数', 1, 120)
  const limit = integer(limitKm, '保証の走行距離上限', 0, 1000000)
  const ownership = integer(ownershipMonths, '予定保有月数', 1, 180)
  if (limit < start) throw new RangeError('走行距離上限は保証始期の走行距離以上にしてください')
  const mileageMonths = (limit - start) * 12 / annual
  const expiresMonths = Math.min(months, mileageMonths)
  const uncoveredMonths = Math.max(0, ownership - expiresMonths)
  return {
    mileageMonths,
    expiresMonths,
    uncoveredMonths,
    endsBy: mileageMonths < months ? 'distance' : mileageMonths > months ? 'time' : 'both',
  }
}
