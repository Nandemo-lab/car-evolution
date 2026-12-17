// 2024-06 launch, normal passenger cars only. Honda's launch price table
// and "FREED e:HEV／FREED 主要諸元" in the same month's press information.
// No later model year, dealer options, current inventory, or safety fitment inferred.
export const FREED_LAUNCH_SOURCES = Object.freeze({
  variants: 'https://global.honda/jp/news/2024/4240627-freed.html',
  dimensions: 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf#page=46',
})

const row = (type, drive, seats, gas, hybrid) => Object.freeze({
  id: [type.toLowerCase().replaceAll(' ', '-'), drive.toLowerCase(), seats].join('-'),
  type, drive, seats, rows: seats === 5 ? 2 : 3,
  body: Object.freeze({ length: 4310, width: type === 'CROSSTAR' ? 1720 : 1695, height: drive === '4WD' ? 1780 : 1755 }),
  prices: Object.freeze({ gas, hybrid }),
})
export const FREED_LAUNCH_VARIANTS = Object.freeze([
  row('AIR', 'FF', 6, 2508000, 2857800),
  row('AIR', '4WD', 6, 2739000, 3088800),
  row('AIR EX', 'FF', 6, 2697200, 3047000),
  row('AIR EX', 'FF', 7, 2741200, 3091000),
  row('AIR EX', '4WD', 6, 2928200, 3278000),
  row('CROSSTAR', 'FF', 5, 2812700, 3162500),
  row('CROSSTAR', 'FF', 6, 2856700, 3206500),
  row('CROSSTAR', '4WD', 5, 3043700, 3393500),
  row('CROSSTAR', '4WD', 6, 3087700, 3437500),
])

const dimensions = ['length', 'width', 'height']
const asInteger = (input, { name, min, max, optional = false }) => {
  if (input == null || (typeof input === 'string' && input.trim() === '')) {
    if (optional) return null
    throw new RangeError(name + 'を入力してください。')
  }
  if (typeof input !== 'number' && (typeof input !== 'string' || !/^\d+$/.test(input.trim()))) {
    throw new RangeError(name + 'は整数で入力してください。')
  }
  const number = Number(input)
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    throw new RangeError(name + 'は' + min + '〜' + max + 'の整数で入力してください。')
  }
  return number
}

export function evaluateFreedLaunchCandidates(input) {
  const people = asInteger(input.people, { name: '乗車人数', min: 1, max: 20 })
  const drive = input.drive ?? 'any'
  const seatRows = input.rows ?? 'any'
  if (!['any', 'FF', '4WD'].includes(drive) || !['any', '2', '3'].includes(seatRows)) {
    throw new RangeError('駆動方式・座席列の条件を選択してください。')
  }
  const names = { length: '全長の上限', width: '全幅の上限', height: '全高の上限' }
  const limits = Object.fromEntries(dimensions.map(key => [key,
    asInteger(input[key], { name: names[key], min: 1, max: 30000, optional: true })
  ]))
  const results = FREED_LAUNCH_VARIANTS.map(variant => {
    const remaining = Object.fromEntries(dimensions.map(key => [
      key, limits[key] === null ? null : limits[key] - variant.body[key],
    ]))
    const reasons = []
    if (people > variant.seats) reasons.push('乗車定員不足')
    if (seatRows !== 'any' && Number(seatRows) !== variant.rows) reasons.push('座席列が条件外')
    if (drive !== 'any' && drive !== variant.drive) reasons.push('駆動方式が条件外')
    for (const key of dimensions) if (remaining[key] !== null && remaining[key] < 0) reasons.push(names[key] + '超過')
    const incomplete = dimensions.some(key => remaining[key] === null)
    const exactLimit = dimensions.some(key => remaining[key] === 0)
    return {
      ...variant, remaining, reasons,
      // Even if all positive, this is ONLY a nominal-dimension screen, never physical fitment.
      status: reasons.length ? 'excluded' : exactLimit ? 'borderline' : incomplete ? 'unmeasured' : 'candidate',
    }
  })
  return {
    limits, people, drive, rows: seatRows,
    results, candidates: results.filter(result => result.status !== 'excluded'),
    excluded: results.filter(result => result.status === 'excluded'),
  }
}
