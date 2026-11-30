// Only keys from the published, source-backed grade registry may enter a list.
// The URL is the entire state: no cookies, localStorage or remote requests.
export const MAX_CANDIDATES = 3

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

export function candidateShareQuery(keys, rows, filters = {}, comparison = '') {
  const values = new URLSearchParams(comparison)
  const accepted = selectCandidateKeys(keys.join(','), rows)
  if (accepted.length) values.set('candidates', accepted.join(','))
  for (const [name, value] of Object.entries(filters)) {
    if (!['maker', 'seats', 'drive', 'powertrain', 'yearMin', 'lengthMax', 'widthMax', 'heightMax', 'slidingDoors'].includes(name)) continue
    if (value === true) values.set(name, '1')
    else if (value !== false && value != null && String(value).trim()) values.set(name, String(value).trim())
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
