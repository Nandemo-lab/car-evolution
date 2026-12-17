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
    validateKeys(row, ['partner','a8Clicks','generated','confirmed','denied','pending','generatedYen','confirmedYen'], 'A8 row')
    if (!partnerPattern.test(row.partner) || a8Seen.has(row.partner)) throw new Error('Invalid or duplicate A8 partner')
    a8Seen.add(row.partner)
    for (const key of ['a8Clicks','generated','confirmed','denied','pending']) count(row[key],key)
    money(row.generatedYen,'A8 generated reward')
    money(row.confirmedYen,'A8 confirmed reward')
  }
  const partners = [...new Set([...(ga4 ?? []).map(r=>r.partner), ...(a8 ?? []).map(r=>r.partner)])].sort().map(partner => {
    const g = ga4 == null ? null : ga4.filter(r => r.partner === partner)
    const a = a8?.find(r => r.partner === partner)
    // An absent program row is unknown, not zero: an export may be partial.
    return { partner, ga4ClickEvents: g == null || !g.length ? null : sumKnown(g,'clicks'),
      a8Clicks:a?.a8Clicks ?? null, generated:a?.generated ?? null, confirmed:a?.confirmed ?? null,
      denied:a?.denied ?? null, pending:a?.pending ?? null, generatedYen:a?.generatedYen ?? null, confirmedYen:a?.confirmedYen ?? null,
      periodGeneratedPerClick:a?.a8Clicks>0 && a?.generated!=null ? a.generated/a.a8Clicks : null }
  })
  const breakdown = field => ga4 == null ? null : Object.fromEntries([...new Set(ga4.map(r => r[field]))].sort().map(value =>
    [value, ga4.filter(r=>r[field]===value).reduce((sum,r)=>sum+r.clicks,0)]))
  const a8ConfirmedYen = a8Complete ? sumKnown(a8,'confirmedYen') : null
  const a8GeneratedYen = a8Complete ? sumKnown(a8,'generatedYen') : null
  const a8Clicks = a8Complete ? sumKnown(a8,'a8Clicks') : null
  const a8Generated = a8Complete ? sumKnown(a8,'generated') : null
  const adsenseConfirmedYen = money(data.adsenseConfirmedYen,'AdSense confirmed')
  const operatingCostYen = money(data.operatingCostYen,'cost')
  const pageViews = count(data.pageViews,'page views')
  const gscClicks = count(data.gscClicks,'GSC clicks')
  return { period:data.period, site:data.site, pageViews, gscClicks,
    ga4ExportComplete:ga4Complete, a8ExportComplete:a8Complete,
    ga4ClickEvents:ga4Complete ? sumKnown(ga4,'clicks') : null, a8Clicks,
    a8Generated, a8Confirmed:a8Complete ? sumKnown(a8,'confirmed') : null, a8Denied:a8Complete ? sumKnown(a8,'denied') : null,
    a8Pending:a8Complete ? sumKnown(a8,'pending') : null, a8GeneratedYen, a8ConfirmedYen,
    a8PeriodGeneratedPerClick:a8Clicks>0 && a8Generated!=null ? a8Generated/a8Clicks : null, adsenseConfirmedYen, operatingCostYen,
    netConfirmedYen:[a8ConfirmedYen,adsenseConfirmedYen,operatingCostYen].every(v=>v!=null) ?
      a8ConfirmedYen+adsenseConfirmedYen-operatingCostYen : null,
    partnerAggregates:partners, ga4ByPage:ga4Complete ? breakdown('pagePath') : null, ga4BySlot:ga4Complete ? breakdown('slot') : null, ga4ByDevice:ga4Complete ? breakdown('device') : null,
    scope:'aggregate only; no individual click-to-conversion attribution', outboundRequests:0 }
}
export function compareMonthlyKpi(current, prior) {
  if (current.site !== prior.site || current.period <= prior.period) throw new Error('Prior period must precede current period')
  const keys = ['pageViews','gscClicks','ga4ClickEvents','a8Clicks','a8Generated','a8Confirmed','a8GeneratedYen','a8ConfirmedYen','netConfirmedYen']
  return Object.fromEntries(keys.map(key => [key, current[key] == null || prior[key] == null ? null : current[key]-prior[key]]))
}

// Compare equal full JST calendar windows, deliberately excluding the
// deployment day (2026-12-17). The report is a period comparison, NOT causal
// lift or individual attribution; confirmation may fall outside the click window.
export const affiliateReleaseWindows = Object.freeze({
  before: Object.freeze({start:'2026-12-10',end:'2026-12-16'}),
  after: Object.freeze({start:'2026-12-18',end:'2026-12-24'}),
})
const dayPattern = /^\d{4}-\d{2}-\d{2}$/
function validDay(day) {
  if (typeof day !== 'string' || !dayPattern.test(day)) return false
  const time=Date.parse(day+'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===day
}
export function summarizeAffiliateReleaseComparison(data) {
  validateKeys(data,['before','after'],'release comparison')
  const parse=(key)=>{
    const input=data[key], window=affiliateReleaseWindows[key]
    if(input==null) return {window,report:null,reason:'not-collected'}
    validateKeys(input,['start','end','timezone','asOfDate','ga4SettledThrough','a8SettledThrough','gscSettledThrough','report'],'release window')
    if(input.start!==window.start || input.end!==window.end || input.timezone!=='Asia/Tokyo' || !validDay(input.asOfDate)) throw new Error('Unexpected window or timezone')
    if(input.asOfDate<=window.end) return {window,report:null,reason:'window-not-complete'}
    for(const field of ['ga4SettledThrough','a8SettledThrough','gscSettledThrough']) {
      if(input[field]!=null && (!validDay(input[field]) || input[field]>=input.asOfDate)) throw new Error('Invalid source settlement date')
    }
    if(input.report?.site!=='carvista.jp'||input.report?.period!=='2026-12') throw new Error('Unexpected report scope')
    const settled=field=>input[field]!=null && input[field]>=window.end
    // Discard unsettled source rows, not merely the aggregate, so incomplete
    // partner totals cannot be mistaken for measured results in the breakdown.
    const ga4Ready=settled('ga4SettledThrough'), a8Ready=settled('a8SettledThrough'), gscReady=settled('gscSettledThrough')
    const report=summarizeMonthlyKpi({...input.report,
      pageViews:ga4Ready?input.report.pageViews:null,
      gscClicks:gscReady?input.report.gscClicks:null,
      ga4AffiliateRows:ga4Ready?input.report.ga4AffiliateRows:null,
      ga4ExportComplete:ga4Ready&&input.report.ga4ExportComplete===true,
      a8Programs:a8Ready?input.report.a8Programs:null,
      a8ExportComplete:a8Ready&&input.report.a8ExportComplete===true})
    return {window,report,reason:null,settled:{ga4:ga4Ready,a8:a8Ready,gsc:gscReady}}
  }
  const before=parse('before'), after=parse('after')
  const keys=['pageViews','gscClicks','ga4ClickEvents','a8Clicks','a8Generated','a8GeneratedYen','a8Confirmed','a8ConfirmedYen','operatingCostYen','netConfirmedYen']
  const changes=Object.fromEntries(keys.map(key=>[key,before.report?.[key]==null||after.report?.[key]==null?null:after.report[key]-before.report[key]]))
  return {site:'carvista.jp',releaseDay:'2026-12-17',timezone:'Asia/Tokyo',before,after,changes,
    caveat:'Equal full-day periods; date-of-confirmation differs from date-of-click and no causal or cohort attribution is implied.',outboundRequests:0}
}
