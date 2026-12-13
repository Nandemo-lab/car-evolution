function integer(raw, label, min, max) {
  if (typeof raw !== 'string' && typeof raw !== 'number' || String(raw).trim() === '') throw new RangeError(`${label}を入力してください`)
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new RangeError(`${label}は${min}〜${max}の整数で入力してください`)
  return value
}

// This is a mileage pacing illustration, not a prediction of repair claims.
// Time and distance are both measured from the warranty's actual start.
export function warrantyWindow({ startKm, annualKm, durationMonths, limitKm, ownershipMonths, oneTimeKm, oneTimeMonth, annualKmAfter, annualKmChangeMonth }) {
  const start = integer(startKm, '保証始期の走行距離', 0, 1000000)
  const annual = integer(annualKm, '予定年間走行距離', 1, 100000)
  const months = integer(durationMonths, '保証月数', 1, 120)
  const limit = integer(limitKm, '保証の走行距離上限', 0, 1000000)
  const ownership = integer(ownershipMonths, '予定保有月数', 1, 180)
  if (limit < start) throw new RangeError('走行距離上限は保証始期の走行距離以上にしてください')
  const hasNewPace = annualKmAfter !== undefined && String(annualKmAfter).trim() !== ''
  const hasChangeMonth = annualKmChangeMonth !== undefined && String(annualKmChangeMonth).trim() !== ''
  if (hasNewPace !== hasChangeMonth) throw new RangeError('変更後の年間走行距離と変更月を両方入力してください')
  const changedAnnual = hasNewPace ? integer(annualKmAfter, '変更後の予定年間走行距離', 1, 100000) : annual
  const changeMonth = hasChangeMonth ? integer(annualKmChangeMonth, '走行距離を変更する月', 0, 180) : Infinity
  if (changeMonth > ownership && hasChangeMonth) throw new RangeError('走行距離を変更する月は保有予定期間内にしてください')
  const distanceLimit = limit - start
  const beforeRate = annual / 12
  const afterRate = changedAnnual / 12
  const distanceAt = month => beforeRate * Math.min(month, changeMonth) + afterRate * Math.max(0, month - changeMonth)
  const monthAtDistance = distance => distance <= beforeRate * changeMonth
    ? distance / beforeRate
    : changeMonth + (distance - beforeRate * changeMonth) / afterRate
  const unchangedExpiresMonths = Math.min(months, distanceLimit / beforeRate)
  const ordinaryMileageMonths = monthAtDistance(distanceLimit)
  const ordinaryExpiresMonths = Math.min(months, ordinaryMileageMonths)
  const hasTripKm = oneTimeKm !== undefined && String(oneTimeKm).trim() !== ''
  const hasTripMonth = oneTimeMonth !== undefined && String(oneTimeMonth).trim() !== ''
  if (hasTripKm !== hasTripMonth) throw new RangeError('一時的な長距離走行の距離と予定月を両方入力してください')
  let mileageMonths = ordinaryMileageMonths
  if (hasTripKm) {
    const tripKm = integer(oneTimeKm, '一時的な長距離走行', 0, 100000)
    const tripMonth = integer(oneTimeMonth, '長距離走行の予定月', 0, 180)
    if (tripMonth > ownership) throw new RangeError('長距離走行の予定月は保有予定期間内にしてください')
    const distanceBeforeTrip = distanceAt(tripMonth)
    if (ordinaryMileageMonths > tripMonth) {
      mileageMonths = distanceBeforeTrip + tripKm >= distanceLimit
        ? tripMonth : monthAtDistance(distanceLimit - tripKm)
    }
  }
  const expiresMonths = Math.min(months, mileageMonths)
  const uncoveredMonths = Math.max(0, ownership - expiresMonths)
  return {
    mileageMonths,
    expiresMonths,
    uncoveredMonths,
    endsBy: mileageMonths < months ? 'distance' : mileageMonths > months ? 'time' : 'both',
    ...(hasNewPace ? { unchangedExpiresMonths, paceDifferenceMonths: ordinaryExpiresMonths - unchangedExpiresMonths } : {}),
    ...(hasTripKm ? { ordinaryExpiresMonths, tripAdvancesByMonths: Math.max(0, ordinaryExpiresMonths - expiresMonths) } : {}),
  }
}
