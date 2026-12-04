import { availableComparisonSpecs } from './compare-selection.js'
import { normalizeModelQuery, japaneseModelAliases, modelQueryTerms, modelYearFromTerm } from './model-finder.js'
import { scopedVehicleAliases } from './scoped-vehicle-aliases.js'

// Keep the controls aligned with the earliest published source-backed grade.
export const VERIFIED_YEAR_BOUNDS = Object.freeze({ min: 1989, max: 2035 })

// A row represents one year/grade/drive combination backed by its own source.
// Missing facts remain unknown; a model name or body shape never fills a gap.
export function verifiedVehicleRows(cars) {
  return cars.flatMap(car => car.generations.flatMap((generation, index) =>
    availableComparisonSpecs(car.slug, index)
      .filter(spec => spec.source && spec.grade && spec.code)
      .map(spec => ({ car, generation, index, spec,
        key: `${car.slug}:${index}:${spec.id}`,
        year: Number(/^\d{4}年/.exec(spec.grade)?.[0].slice(0, 4)) || null,
      }))))
}

// Use the stated drivetrain, not the presence of an engine word. Series
// hybrids also contain a gasoline engine, while a BEV has no fuel economy.
export function powertrainCategory(value) {
  const text = String(value || '')
  if (/プラグインハイブリッド|plug[\s-]*in|PHEV|PHV/i.test(text)) return 'プラグインハイブリッド'
  if (/BEV|電気自動車/.test(text)) return '電気自動車'
  if (/ハイブリッド|HYBRID|e:HEV|e-POWER|e-BOXER|ガソリン.*モーター/i.test(text)) return 'ハイブリッド'
  if (/ディーゼル|軽油/.test(text)) return 'ディーゼル'
  if (/ガソリン|レギュラー|ハイオク|無鉛プレミアム/.test(text)) return 'ガソリン'
  return null
}

// A single-letter grade (G, X, Z, etc.) must match a grade token exactly.
// Substring matching the whole description would also match unrelated model
// names, type codes and equipment text, so keep the exception narrow.
function matchesVehicleTerm(term, labels, grade) {
  if (term.length >= 2) return labels.some(label => label.includes(term))
  if (!/^[a-z]$/.test(term)) return false
  return String(grade || '').normalize('NFKC').split(/[\s・･,、（）()／/]+/)
    .some(token => normalizeModelQuery(token) === term)
}

function scopedVehicleQuery(query, car) {
  const text = String(query).normalize('NFKC').replace(/\s+/g, ' ').trim()
  for (const value of [car.searchName, car.vehicleName]) {
    const name = String(value || '').normalize('NFKC').replace(/\s+/g, ' ').trim()
    if (!name.includes(' ')) continue
    const at = text.toLowerCase().indexOf(name.toLowerCase())
    if (at < 0 || at > 0 && !/[\s,、／/]/.test(text[at - 1]) ||
      at + name.length < text.length && !/[\s,、／/]/.test(text[at + name.length])) continue
    return `${text.slice(0, at)} ${car.slug} ${text.slice(at + name.length)}`
  }
  return text
}

export function filterVerifiedVehicles(rows, filters = {}) {
  // Catalog generation labels often print two alternative chassis codes with
  // a slash. Each grade has one exact code, so treating both words as required
  // would incorrectly return zero matches. Refuse the group if either printed
  // code has no published exact-grade row; a typo must not broaden the search.
  const query = String(filters.vehicleQuery || '').normalize('NFKC')
  const alternativeCodes = []
  const ungroupedQuery = query.replace(/\b((?:[A-Za-z0-9]+-)?[A-Za-z]{2,}\d+[A-Za-z0-9]*)\s*[/／]\s*((?:[A-Za-z0-9]+-)?[A-Za-z]{2,}\d+[A-Za-z0-9]*)\b/g,
    (_, first, second) => {
      alternativeCodes.push([normalizeModelQuery(first), normalizeModelQuery(second)])
      return ' '
    })
  if (alternativeCodes.length) {
    const publishedByCar = new Map()
    for (const { car, spec } of rows) {
      if (!publishedByCar.has(car.slug)) publishedByCar.set(car.slug, new Set())
      for (const code of [spec.code, spec.code?.split('-').at(-1)].filter(Boolean)) {
        publishedByCar.get(car.slug).add(normalizeModelQuery(code))
      }
    }
    if (alternativeCodes.some(group => ![...publishedByCar.values()].some(codes =>
      group.every(code => codes.has(code))))) return []
  }
  return rows.filter(({ car, generation, spec, year }) => {
    if (alternativeCodes.some(group => !group.some(code =>
      [spec.code, spec.code?.split('-').at(-1)].filter(Boolean).map(normalizeModelQuery).includes(code)))) return false
    if (ungroupedQuery.trim()) {
      const terms = modelQueryTerms(scopedVehicleQuery(ungroupedQuery, car))
      const modelLabels = [car.searchName || car.vehicleName, car.slug, ...japaneseModelAliases(car.slug)]
        .filter(Boolean).map(normalizeModelQuery)
      // Model aliases may include chassis codes. A code has to belong to
      // this exact grade row; a generation's code list can contain other drives.
      const aliases = scopedVehicleAliases(car, [spec.grade, generation?.title]).filter(alias => !/\d/.test(alias) ||
        [generation?.title, spec.grade, spec.code].some(value =>
          value && normalizeModelQuery(value).includes(normalizeModelQuery(alias))))
      const labels = [car.searchName || car.vehicleName, car.slug, ...japaneseModelAliases(car.slug), ...aliases, car.brand || car.maker,
        generation?.title,
        spec.grade, spec.code, spec.code?.split('-').at(-1)]
        .filter(Boolean).map(normalizeModelQuery)
      if (terms.some(term => {
        // A catalog grade may mention an earlier announcement year. A year
        // query selects the row's stated grade year, never a year in its note.
        // Reuse the public model search's 西暦・元号 conversion so the same
        // exact catalog row does not disappear after entering this filter.
        const queryYear = modelYearFromTerm(term)
        if (queryYear !== null) return year !== queryYear
        // A generation title may list several sibling type codes. A query for
        // one code must use this grade's own printed code, not that list.
        if (/[a-z]\d/.test(term) && !modelLabels.some(label => label.includes(term))) {
          return ![spec.code, spec.grade].some(value => value && normalizeModelQuery(value).includes(term))
        }
        return !matchesVehicleTerm(term, labels, spec.grade)
      })) return false
    }
    if (filters.maker && (car.brand || car.maker) !== filters.maker) return false
    if (filters.seats && spec.seats !== Number(filters.seats)) return false
    for (const key of ['length', 'width', 'height']) {
      if (filters[`${key}Max`] && !(Number.isFinite(spec[key]) && spec[key] <= Number(filters[`${key}Max`]))) return false
    }
    if (filters.turningRadiusMax && !(Number.isFinite(spec.turningRadius) &&
      spec.turningRadius <= Number(filters.turningRadiusMax))) return false
    if (filters.fuelCycle && !(Number.isFinite(spec.fuelEconomy?.kmPerL) &&
      spec.fuelEconomy.cycle === filters.fuelCycle)) return false
    if (filters.drive && spec.drive !== filters.drive) return false
    if (filters.powertrain && powertrainCategory(spec.powertrain) !== filters.powertrain) return false
    if (filters.yearMin && !(year && year >= Number(filters.yearMin))) return false
    if (filters.yearMax && !(year && year <= Number(filters.yearMax))) return false
    if (filters.slidingDoors && !(spec.slidingDoors === true && spec.doorSource)) return false
    return true
  })
}

export function verifiedYearLimits(rows) {
  const years = rows.map(row => row.year).filter(Number.isInteger)
  return { min: years.length ? Math.min(...years) : VERIFIED_YEAR_BOUNDS.min, max: VERIFIED_YEAR_BOUNDS.max }
}

export function filterInputConflict(filters = {}, yearLimits = verifiedYearLimits([])) {
  // Invalid numeric controls must not look like an absence of documented
  // grades. Browser form validation does not run when filters update on input.
  const numeric = {
    yearMin: ['発売年以降', yearLimits.min, yearLimits.max, 1],
    yearMax: ['発売年以前', yearLimits.min, yearLimits.max, 1],
    lengthMax: ['全長の上限', 2000, 7000, 1], widthMax: ['全幅の上限', 1200, 2600, 1],
    heightMax: ['全高の上限', 1100, 3500, 1], turningRadiusMax: ['最小回転半径の上限', 3, 9, 0.1],
  }
  for (const [name, [label, min, max, step]] of Object.entries(numeric)) {
    const raw = filters[name]
    if (raw === '' || raw == null) continue
    const value = Number(raw)
    if (!Number.isFinite(value) || value < min || value > max ||
        Math.abs(value / step - Math.round(value / step)) > 1e-8) {
      return `${label}は${min}〜${max}の範囲で${step === 1 ? '整数' : '0.1刻み'}を入力してください。`
    }
  }
  const min = Number(filters.yearMin)
  const max = Number(filters.yearMax)
  if (filters.yearMin && filters.yearMax && Number.isFinite(min) && Number.isFinite(max) && min > max) {
    return '発売年の下限が上限より後になっています。年式の範囲を見直してください。'
  }
  return null
}

// A shortlist is a comparison of exact catalog rows, never model-wide
// estimates. Keep unknown values visible and do not rank mixed test cycles.
export function candidateComparisonFacts(keys, rows) {
  const selected = keys.map(key => rows.find(row => row.key === key)).filter(Boolean).slice(0, 3)
  const fuel = selected.map(({ spec }) => spec.fuelEconomy)
  const cycles = new Set(fuel.map(item => item?.cycle).filter(Boolean))
  return {
    selected,
    commonFuelCycle: selected.length >= 2 && fuel.every(item => Number.isFinite(item?.kmPerL)) && cycles.size === 1
      ? fuel[0].cycle : null,
  }
}

export function validGenerationPrefill(value, car) {
  return /^(0|[1-9]\d?)$/.test(value || '') && Number(value) < (car?.generations?.length ?? 0)
}

export function checkedVehicleQuestions(spec) {
  if (!spec?.source || !spec.grade || !spec.code) return []
  const questions = [
    `車検証の型式と販売店のグレード表記が、${spec.grade}・${spec.code}と一致するか`,
    Number.isInteger(spec.seats) ? `この個体の乗車定員が${spec.seats}人で、後席・シートベルトの構成が一致するか` : null,
    spec.drive ? `この個体の駆動方式が${spec.drive}で、売買書面にも同じ条件が記載されているか` : null,
    spec.powertrain ? `動力方式が${spec.powertrain}で、整備記録と保証の対象範囲を確認したか` : null,
    spec.slidingDoors === true && spec.doorSource ? '左右スライドドアの開閉・安全装置・オプション装備を実車で確認したか' : null,
  ]
  return questions.filter(Boolean)
}
