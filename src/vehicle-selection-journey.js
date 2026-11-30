// Only keys from the published, source-backed grade registry may enter a list.
// The URL is the entire state: no cookies, localStorage or remote requests.
export const MAX_CANDIDATES = 3
const SAVED_CANDIDATES_KEY = 'carvista.verified-candidates.v1'

export function selectCandidateKeys(raw, rows) {
  const keys = String(raw || '').split(',').filter(Boolean)
  if (keys.length > MAX_CANDIDATES || new Set(keys).size !== keys.length) return []
  const published = new Set(rows.map(row => row.key))
  return keys.every(key => published.has(key)) ? keys : []
}

export function addCandidate(keys, key, rows) {
  if (!rows.some(row => row.key === key) || keys.includes(key) || keys.length >= MAX_CANDIDATES) return keys
  return [...keys, key]
}

export function exactComparisonKeys(selection, rows) {
  if (!Array.isArray(selection) || selection.length !== 2) return []
  const keys = selection.map(item => `${item?.car?.slug}:${item?.index}:${item?.specId}`)
  return selectCandidateKeys(keys.join(','), rows).length === 2 ? keys : []
}

export function routeCandidatesForSpec(key, keys, rows) {
  if (!rows.some(row => row.key === key)) return []
  const accepted = selectCandidateKeys((keys || []).join(','), rows)
  return accepted.includes(key) ? accepted : [key, ...accepted.filter(item => item !== key)].slice(0, MAX_CANDIDATES)
}

export function candidateShareQuery(keys, rows, filters = {}, comparison = '') {
  const values = new URLSearchParams(comparison)
  const accepted = selectCandidateKeys(keys.join(','), rows)
  if (accepted.length) values.set('candidates', accepted.join(','))
  const numericLimits = { seats: [1, 10], yearMin: [1990, 2035], lengthMax: [2000, 7000],
    widthMax: [1200, 2600], heightMax: [1100, 3500] }
  for (const [name, value] of Object.entries(filters)) {
    if (name === 'slidingDoors') { if (value === true) values.set(name, '1'); continue }
    if (value == null || value === false || value === '') continue
    if (Object.hasOwn(numericLimits, name)) {
      const number = Number(value)
      const [min, max] = numericLimits[name]
      if (Number.isInteger(number) && number >= min && number <= max &&
        (name !== 'seats' || rows.some(row => row.spec?.seats === number))) values.set(name, String(number))
    } else if (name === 'maker' && rows.some(row => (row.car?.brand || row.car?.maker) === value)) values.set(name, String(value))
    else if (name === 'drive' && rows.some(row => row.spec?.drive === value)) values.set(name, String(value))
    else if (name === 'powertrain' && ['ガソリン', 'ハイブリッド', 'プラグインハイブリッド'].includes(value)) values.set(name, value)
  }
  return `?${values}`
}

export function specJourneyLinks(key, rows) {
  const row = rows.find(item => item.key === key)
  if (!row) return null
  const parameter = new URLSearchParams({ spec: key })
  return {
    parking: `/parking-clearance.html?${parameter}`,
    checklist: `/used-car-condition-checklist.html?${parameter}`,
    detail: row.car.href || `/cars/${row.car.slug}.html`,
  }
}

// Explicit opt-in only. Never persist a price, parking address or other
// visitor-supplied information with the three published catalog keys.
export function saveCandidateList(keys, rows, storage) {
  const accepted = selectCandidateKeys(keys.join(','), rows)
  if (!accepted.length) return false
  try {
    storage.setItem(SAVED_CANDIDATES_KEY, JSON.stringify({ version: 1, keys: accepted }))
    return true
  } catch { return false }
}

export function restoreCandidateList(rows, storage) {
  try {
    const saved = JSON.parse(storage.getItem(SAVED_CANDIDATES_KEY) || 'null')
    if (saved?.version !== 1 || !Array.isArray(saved.keys) || saved.keys.some(key => typeof key !== 'string')) return []
    return selectCandidateKeys(saved.keys.join(','), rows)
  } catch { return [] }
}

export function clearSavedCandidates(storage) {
  try { storage.removeItem(SAVED_CANDIDATES_KEY); return true } catch { return false }
}
