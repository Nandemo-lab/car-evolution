// Offline monthly aggregation. Inputs must be aggregate exports for CarVista
// only, not user identifiers, raw URLs with query strings, or click-level data.
// GA4 click events are NOT A8 clicks/conversions; only compare aggregates.
const periodPattern = /^\d{4}-(?:0[1-9]|1[0-2])$/
const partnerPattern = /^[a-z0-9_-]{1,40}$/
const pagePattern = /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/
const slots = new Set(['car-before-back-home','comparison-before-more','guide-decision'])
const devices = new Set(['mobile','desktop','tablet','unknown'])
const events = new Set(['click_vehicle_valuation','click_used_car_search'])
function validateKeys(row, keys, label) {
  if (!row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).some(k => !keys.includes(k))) throw new Error('Unexpected fields: '+label)
}
function count(n, field, nullable = true) {
  if (nullable && n == null) return null
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid count: '+field)
  return n
}
function money(n, field) { if (n == null) return null; if (!Number.isFinite(n) || n < 0) throw new Error('Invalid amount: '+field); return n }
function sumKnown(rows, key) {
  if (rows == null || rows.some(row => row[key] == null)) return null
  return rows.reduce((sum,row) => sum+row[key],0)
}
export function summarizeMonthlyKpi(data) {
  validateKeys(data, ['period','site','pageViews','gscClicks','ga4AffiliateRows','ga4ExportComplete','a8Programs','a8ExportComplete','adsenseConfirmedYen','operatingCostYen'], 'report')
  if (!periodPattern.test(data.period) || data.site !== 'carvista.jp') throw new Error('Invalid report period or site')
  const ga4 = data.ga4AffiliateRows
  const a8 = data.a8Programs
  for (const key of ['ga4ExportComplete','a8ExportComplete']) {
    if (data[key] != null && typeof data[key] !== 'boolean') throw new Error('Invalid completeness flag: '+key)
  }
  const ga4Complete = data.ga4ExportComplete === true && Array.isArray(ga4)
  const a8Complete = data.a8ExportComplete === true && Array.isArray(a8)
  if (ga4 != null && !Array.isArray(ga4)) throw new Error('Invalid GA4 aggregate')
  if (a8 != null && !Array.isArray(a8)) throw new Error('Invalid A8 aggregate')
  const ga4Seen = new Set(), a8Seen = new Set()
  for (const row of ga4 ?? []) {
    validateKeys(row, ['partner','event','pagePath','slot','device','clicks'], 'GA4 row')
    if (!partnerPattern.test(row.partner) || !pagePattern.test(row.pagePath) || !events.has(row.event) ||
        !slots.has(row.slot) || !devices.has(row.device)) throw new Error('Invalid GA4 dimensions')
    count(row.clicks,'GA4 clicks',false)
    const key = [row.partner,row.event,row.pagePath,row.slot,row.device].join('|')
    if (ga4Seen.has(key)) throw new Error('Duplicate GA4 aggregate')
    ga4Seen.add(key)
  }
  for (const row of a8 ?? []) {
    validateKeys(row, ['partner','a8Clicks','generated','confirmed','denied','pending','confirmedYen'], 'A8 row')
    if (!partnerPattern.test(row.partner) || a8Seen.has(row.partner)) throw new Error('Invalid or duplicate A8 partner')
    a8Seen.add(row.partner)
    for (const key of ['a8Clicks','generated','confirmed','denied','pending']) count(row[key],key)
    money(row.confirmedYen,'A8 confirmed reward')
  }
  const partners = [...new Set([...(ga4 ?? []).map(r=>r.partner), ...(a8 ?? []).map(r=>r.partner)])].sort().map(partner => {
    const g = ga4 == null ? null : ga4.filter(r => r.partner === partner)
    const a = a8?.find(r => r.partner === partner)
    // An absent program row is unknown, not zero: an export may be partial.
    return { partner, ga4ClickEvents: g == null || !g.length ? null : sumKnown(g,'clicks'),
      a8Clicks:a?.a8Clicks ?? null, generated:a?.generated ?? null, confirmed:a?.confirmed ?? null,
      denied:a?.denied ?? null, pending:a?.pending ?? null, confirmedYen:a?.confirmedYen ?? null }
  })
  const breakdown = field => ga4 == null ? null : Object.fromEntries([...new Set(ga4.map(r => r[field]))].sort().map(value =>
    [value, ga4.filter(r=>r[field]===value).reduce((sum,r)=>sum+r.clicks,0)]))
  const a8ConfirmedYen = a8Complete ? sumKnown(a8,'confirmedYen') : null
  const adsenseConfirmedYen = money(data.adsenseConfirmedYen,'AdSense confirmed')
  const operatingCostYen = money(data.operatingCostYen,'cost')
  const pageViews = count(data.pageViews,'page views')
  const gscClicks = count(data.gscClicks,'GSC clicks')
  return { period:data.period, site:data.site, pageViews, gscClicks,
    ga4ExportComplete:ga4Complete, a8ExportComplete:a8Complete,
    ga4ClickEvents:ga4Complete ? sumKnown(ga4,'clicks') : null, a8Clicks:a8Complete ? sumKnown(a8,'a8Clicks') : null,
    a8Generated:a8Complete ? sumKnown(a8,'generated') : null, a8Confirmed:a8Complete ? sumKnown(a8,'confirmed') : null, a8Denied:a8Complete ? sumKnown(a8,'denied') : null,
    a8Pending:a8Complete ? sumKnown(a8,'pending') : null, a8ConfirmedYen, adsenseConfirmedYen, operatingCostYen,
    netConfirmedYen:[a8ConfirmedYen,adsenseConfirmedYen,operatingCostYen].every(v=>v!=null) ?
      a8ConfirmedYen+adsenseConfirmedYen-operatingCostYen : null,
    partnerAggregates:partners, ga4ByPage:ga4Complete ? breakdown('pagePath') : null, ga4BySlot:ga4Complete ? breakdown('slot') : null, ga4ByDevice:ga4Complete ? breakdown('device') : null,
    scope:'aggregate only; no individual click-to-conversion attribution', outboundRequests:0 }
}
export function compareMonthlyKpi(current, prior) {
  if (current.site !== prior.site || current.period <= prior.period) throw new Error('Prior period must precede current period')
  const keys = ['pageViews','gscClicks','ga4ClickEvents','a8Clicks','a8Generated','a8Confirmed','a8ConfirmedYen','netConfirmedYen']
  return Object.fromEntries(keys.map(key => [key, current[key] == null || prior[key] == null ? null : current[key]-prior[key]]))
}
