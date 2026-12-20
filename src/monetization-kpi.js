import { summarizeManagedVisibility, summarizeLegacyVisibility } from './managed-visibility-kpi.js'
// Offline monthly aggregation. Inputs must be aggregate exports for CarVista
// only, not user identifiers, raw URLs with query strings, or click-level data.
// GA4 click events are NOT A8 clicks/conversions; only compare aggregates.
const periodPattern = /^\d{4}-(?:0[1-9]|1[0-2])$/
const partnerPattern = /^[a-z0-9_-]{1,40}$/
const pagePattern = /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/
const slots = new Set(['car-before-back-home','comparison-before-more','guide-decision'])
const devices = new Set(['mobile','desktop','tablet','unknown'])
const events = new Set(['click_vehicle_valuation','click_used_car_search','click_auto_insurance_quote','click_vehicle_inspection_quote'])
// Exact approved InsWeb program, matching the recorded managed affiliate event.
const insuranceQuotePartner = 'a8_s00000000352007'
const inspectionQuotePartner = 'a8_s00000023648003'
const inspectionPilotPaths = new Set(['/car-loan-three-five-ten-year-ownership.html','/hybrid-purchase-gap-total-ownership.html'])
const monthlySources = ['ga4','gsc','a8','adsense','operatingCost']
const netSources = ['a8','adsense','operatingCost']
const definitionIdPattern = /^[a-z0-9][a-z0-9_.-]{0,79}$/
const monthlyMetricSources = {
  pageViews:['ga4'], ga4Users:['ga4'], ga4ClickEvents:['ga4'], ga4AffiliateEventsPerPageView:['ga4'],
  gscClicks:['gsc'], gscImpressions:['gsc'], gscAveragePosition:['gsc'], gscCtr:['gsc'],
  a8Clicks:['a8'], a8Impressions:['a8'], a8ReportedCtr:['a8'], a8PeriodConfirmedYenPerClick:['a8'],
  a8Generated:['a8'], a8Confirmed:['a8'], a8GeneratedYen:['a8'], a8ConfirmedYen:['a8'],
  operatingCostYen:['operatingCost'], adsenseConfirmedYen:['adsense'], netConfirmedYen:netSources
}
// A period label is not evidence of matching windows: GA4 28-day, GSC
// 7-day and A8 month-to-date observations may all have the same month label.
// Only explicitly verified, settled full calendar-month windows may be
// compared. A changed definition ID prevents a misleading delta.
function summarizeMonthlyCoverage(input, period) {
  if (input != null) validateKeys(input,monthlySources,'monthly source coverage')
  const start = period+'-01'
  const last = new Date(start+'T00:00:00Z')
  last.setUTCMonth(last.getUTCMonth()+1)
  last.setUTCDate(0)
  const end = last.toISOString().slice(0,10)
  const sources = Object.fromEntries(monthlySources.map(source=>{
    const row=input?.[source]
    if(row==null) return [source,{status:'not-verified',definitionId:null}]
    validateKeys(row,['start','end','timezone','asOfDate','settledThrough','definitionId'],'monthly '+source+' coverage')
    if (!validDay(row.start) || !validDay(row.end) || row.start>row.end ||
        !validDay(row.asOfDate) || (row.timezone!=null && (typeof row.timezone!=='string'||!/^[A-Za-z_]+(?:\/[A-Za-z_+-]+)*$/.test(row.timezone))) || (row.settledThrough!=null && (!validDay(row.settledThrough)||row.settledThrough>=row.asOfDate)) ||
        (row.definitionId!=null && (typeof row.definitionId!=='string'||!definitionIdPattern.test(row.definitionId)))) throw Error('Invalid monthly source coverage: '+source)
    const definitionId=row.definitionId??null
    const status = row.start!==start || row.end!==end || row.timezone!=='Asia/Tokyo' ? 'window-mismatch' :
      row.asOfDate<=end ? 'window-not-closed' : row.settledThrough==null || row.settledThrough<end ? 'not-settled' :
      definitionId==null ? 'definition-unverified' : 'complete'
    return [source,{status,definitionId,start:row.start,end:row.end,timezone:row.timezone??null,asOfDate:row.asOfDate,settledThrough:row.settledThrough??null}]
  }))
  return {start,end,timezone:'Asia/Tokyo',sources}
}
function confirmedNet(a8,adsense,cost) {
  return [a8,adsense,cost].every(value=>value!=null) ? a8+adsense-cost : null
}
function validateKeys(row, keys, label) {
  if (!row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).some(k => !keys.includes(k))) throw new Error('Unexpected fields: '+label)
}
function count(n, field, nullable = true) {
  if (nullable && n == null) return null
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid count: '+field)
  return n
}
function money(n, field) { if (n == null) return null; if (!Number.isFinite(n) || n < 0) throw new Error('Invalid amount: '+field); return n }
function ratio(numerator, denominator) {
  return numerator == null || denominator == null || denominator <= 0 ? null : numerator / denominator
}
// A reported click count can exceed a tracking impression count. In that
// case, keep both source counts, but withhold a conventional CTR.
function reportedCtr(clicks, impressions) {
  return clicks != null && impressions != null && clicks > impressions ? null : ratio(clicks, impressions)
}
function averagePosition(n) {
  if (n == null) return null
  if (!Number.isFinite(n) || n < 1) throw new Error('Invalid GSC average position')
  return n
}
function sumKnown(rows, key) {
  if (rows == null || rows.some(row => row[key] == null)) return null
  return rows.reduce((sum,row) => sum+row[key],0)
}
export function summarizeMonthlyKpi(data) {
  validateKeys(data, ['period','site','pageViews','ga4Users','gscClicks','gscImpressions','gscAveragePosition','ga4AffiliateRows','ga4ExportComplete','a8Programs','a8ExportComplete','expectedA8Partners','adsenseConfirmedYen','operatingCostYen','managedVisibility','legacyVisibility','monthlyCoverage'], 'report')
  if (!periodPattern.test(data.period) || data.site !== 'carvista.jp') throw new Error('Invalid report period or site')
  const ga4 = data.ga4AffiliateRows
  const a8 = data.a8Programs
  for (const key of ['ga4ExportComplete','a8ExportComplete']) {
    if (data[key] != null && typeof data[key] !== 'boolean') throw new Error('Invalid completeness flag: '+key)
  }
  const ga4Complete = data.ga4ExportComplete === true && Array.isArray(ga4)
  if (ga4 != null && !Array.isArray(ga4)) throw new Error('Invalid GA4 aggregate')
  if (a8 != null && !Array.isArray(a8)) throw new Error('Invalid A8 aggregate')
  const ga4Seen = new Set(), a8Seen = new Set()
  for (const row of ga4 ?? []) {
    validateKeys(row, ['partner','event','pagePath','slot','device','clicks'], 'GA4 row')
    if (!partnerPattern.test(row.partner) || !pagePattern.test(row.pagePath) || !events.has(row.event) ||
        !slots.has(row.slot) || !devices.has(row.device)) throw new Error('Invalid GA4 dimensions')
    // Do not let a quote event be attributed to another advertiser or placement.
    const isInsuranceEvent=row.event==='click_auto_insurance_quote'
    if(isInsuranceEvent!==(row.partner===insuranceQuotePartner) || (isInsuranceEvent&&row.slot!=='guide-decision')) throw new Error('Invalid insurance quote attribution')
    const isInspectionEvent=row.event==='click_vehicle_inspection_quote'
    if(isInspectionEvent!==(row.partner===inspectionQuotePartner) || (isInspectionEvent&&(row.slot!=='guide-decision'||!inspectionPilotPaths.has(row.pagePath)))) throw new Error('Invalid inspection quote attribution')
    count(row.clicks,'GA4 clicks',false)
    const key = [row.partner,row.event,row.pagePath,row.slot,row.device].join('|')
    if (ga4Seen.has(key)) throw new Error('Duplicate GA4 aggregate')
    ga4Seen.add(key)
  }
  for (const row of a8 ?? []) {
    validateKeys(row, ['partner','a8Impressions','a8Clicks','generated','confirmed','denied','pending','generatedYen','confirmedYen'], 'A8 row')
    if (!partnerPattern.test(row.partner) || a8Seen.has(row.partner)) throw new Error('Invalid or duplicate A8 partner')
    a8Seen.add(row.partner)
    for (const key of ['a8Impressions','a8Clicks','generated','confirmed','denied','pending']) count(row[key],key)
    money(row.generatedYen,'A8 generated reward')
    money(row.confirmedYen,'A8 confirmed reward')
  }
  // A report's completeness checkbox alone cannot establish site-wide scope.
  // The period-specific inventory must include every program that could accrue
  // confirmed revenue during that period, including stopped programs with open settlements.
  const expected = data.expectedA8Partners
  if (expected != null && (!Array.isArray(expected) || expected.some(p=>typeof p!=='string'||!partnerPattern.test(p)) || new Set(expected).size!==expected.length)) throw Error('Invalid A8 expected program inventory')
  const missingA8Partners = expected == null || a8 == null ? null : expected.filter(p=>!a8Seen.has(p)).sort()
  const unexpectedA8Partners = expected == null || a8 == null ? null : [...a8Seen].filter(p=>!expected.includes(p)).sort()
  const a8ScopeStatus = expected == null ? 'inventory-unverified' : a8 == null ? 'export-unavailable' : missingA8Partners.length || unexpectedA8Partners.length ? 'program-scope-mismatch' : 'scope-match'
  const a8Complete = data.a8ExportComplete === true && a8ScopeStatus === 'scope-match'
  const partners = [...new Set([...(ga4 ?? []).map(r=>r.partner), ...(a8 ?? []).map(r=>r.partner), ...(a8 != null ? expected ?? [] : [])])].sort().map(partner => {
    const g = ga4 == null ? null : ga4.filter(r => r.partner === partner)
    const a = a8?.find(r => r.partner === partner)
    // An absent program row is unknown, not zero: an export may be partial.
    return { partner, ga4ClickEvents: g == null || !g.length ? null : sumKnown(g,'clicks'),
      a8Impressions:a?.a8Impressions ?? null, a8Clicks:a?.a8Clicks ?? null,
      a8ReportedCtr:a8Complete ? reportedCtr(a?.a8Clicks,a?.a8Impressions) : null,
      a8PeriodConfirmedYenPerClick:a8Complete ? ratio(a?.confirmedYen,a?.a8Clicks) : null,
      generated:a?.generated ?? null, confirmed:a?.confirmed ?? null,
      denied:a?.denied ?? null, pending:a?.pending ?? null, generatedYen:a?.generatedYen ?? null, confirmedYen:a?.confirmedYen ?? null,
      periodGeneratedPerClick:a?.a8Clicks>0 && a?.generated!=null ? a.generated/a.a8Clicks : null }
  })
  const breakdown = field => ga4 == null ? null : Object.fromEntries([...new Set(ga4.map(r => r[field]))].sort().map(value =>
    [value, ga4.filter(r=>r[field]===value).reduce((sum,r)=>sum+r.clicks,0)]))
  const a8ConfirmedYen = a8Complete ? sumKnown(a8,'confirmedYen') : null
  const a8GeneratedYen = a8Complete ? sumKnown(a8,'generatedYen') : null
  const a8Clicks = a8Complete ? sumKnown(a8,'a8Clicks') : null
  const a8Impressions = a8Complete ? sumKnown(a8,'a8Impressions') : null
  const a8CtrInconsistent = a8Complete && (a8 ?? []).some(row=>
    row.a8Impressions != null && row.a8Clicks != null && row.a8Clicks > row.a8Impressions)
  const ga4ClickEvents = ga4Complete ? sumKnown(ga4,'clicks') : null
  const a8Generated = a8Complete ? sumKnown(a8,'generated') : null
  const adsenseConfirmedYen = money(data.adsenseConfirmedYen,'AdSense confirmed')
  const operatingCostYen = money(data.operatingCostYen,'cost')
  const pageViews = count(data.pageViews,'page views')
  const ga4Users = count(data.ga4Users,'GA4 users')
  const gscClicks = count(data.gscClicks,'GSC clicks')
  const gscImpressions = count(data.gscImpressions,'GSC impressions')
  const gscAveragePosition = averagePosition(data.gscAveragePosition)
  const monthlyCoverage=summarizeMonthlyCoverage(data.monthlyCoverage,data.period)
  const qualityWarnings = []
  if (data.a8ExportComplete === true && a8ScopeStatus !== 'scope-match') qualityWarnings.push('a8-program-scope-unverified')
  if (a8CtrInconsistent) qualityWarnings.push('a8-reported-clicks-exceed-impressions')
  if (gscClicks != null && gscImpressions != null && gscClicks > gscImpressions) qualityWarnings.push('gsc-clicks-exceed-impressions')
  return { period:data.period, site:data.site, pageViews, ga4Users, gscClicks, gscImpressions, gscAveragePosition,
    gscCtr:reportedCtr(gscClicks,gscImpressions),
    ga4ExportComplete:ga4Complete, a8ExportComplete:a8Complete,
    a8ScopeStatus, missingA8Partners, unexpectedA8Partners,
    ga4ClickEvents, ga4AffiliateEventsPerPageView:ratio(ga4ClickEvents,pageViews),
    a8Clicks, a8Impressions, a8ReportedCtr:a8CtrInconsistent ? null : reportedCtr(a8Clicks,a8Impressions),
    a8PeriodConfirmedYenPerClick:ratio(a8ConfirmedYen,a8Clicks), qualityWarnings,
    a8Generated, a8Confirmed:a8Complete ? sumKnown(a8,'confirmed') : null, a8Denied:a8Complete ? sumKnown(a8,'denied') : null,
    a8Pending:a8Complete ? sumKnown(a8,'pending') : null, a8GeneratedYen, a8ConfirmedYen,
    a8PeriodGeneratedPerClick:a8Clicks>0 && a8Generated!=null ? a8Generated/a8Clicks : null, adsenseConfirmedYen, operatingCostYen,
    monthlyCoverage, netConfirmedYen:netSources.every(source=>monthlyCoverage.sources[source].status==='complete') ?
      confirmedNet(a8ConfirmedYen,adsenseConfirmedYen,operatingCostYen) : null,
    partnerAggregates:partners, ga4ByPage:ga4Complete ? breakdown('pagePath') : null, ga4BySlot:ga4Complete ? breakdown('slot') : null, ga4ByDevice:ga4Complete ? breakdown('device') : null,
    // Canonical validated aggregate rows, never individual clicks; preserves
    // all four dimensions and the event without cross-source attribution.
    ga4ByPartnerPageSlotDevice:ga4Complete ? [...ga4].sort((a,b)=>
      [a.partner,a.pagePath,a.slot,a.device,a.event].join('|').localeCompare([b.partner,b.pagePath,b.slot,b.device,b.event].join('|'),'en'))
        .map(({partner,pagePath,slot,device,event,clicks})=>({partner,pagePath,slot,device,event,clicks:clicks??null})) : null,
    managedVisibility:summarizeManagedVisibility(data.managedVisibility,data.period),
    legacyVisibility:summarizeLegacyVisibility(data.legacyVisibility,data.period),
    scope:'aggregate only; no individual click-to-conversion attribution',
    rateDefinitions:{
      gscCtr:'GSC clicks / GSC impressions in the same window',
      a8ReportedCtr:'A8 clicks / A8 reported impressions; not GA4 pageviews or true ad exposure; null if unavailable or inconsistent',
      ga4AffiliateEventsPerPageView:'GA4 tracked affiliate events / GA4 pageviews, not ad CTR or unique users',
      a8PeriodGeneratedPerClick:'A8 period generated count / A8 period clicks, not cohort conversion',
      a8PeriodConfirmedYenPerClick:'A8 period confirmed yen / A8 period clicks, not click-cohort earnings'
    }, outboundRequests:0 }
}
export function compareMonthlyKpi(current, prior) {
  if (current.site !== prior.site || current.period <= prior.period) throw new Error('Prior period must precede current period')
  return Object.fromEntries(Object.entries(monthlyMetricSources).map(([key,sources]) => {
    const comparable = sources.every(source=>{
      const a=current.monthlyCoverage?.sources?.[source], b=prior.monthlyCoverage?.sources?.[source]
      return a?.status==='complete' && b?.status==='complete' && a.definitionId!=null && a.definitionId===b.definitionId
    })
    return [key, !comparable || current[key] == null || prior[key] == null ? null : current[key]-prior[key]]
  }))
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
// Keep the historical December 17 comparison readable, but future reports
// must pin the actual successful deployment day, not the approval/queue date.
// A reference is caller-supplied; this offline tool cannot authenticate a run.
function resolveReleaseWindows(release) {
  if (release == null) return {day:'2026-12-17',windows:affiliateReleaseWindows,reference:null}
  validateKeys(release,['liveDay','runId','sourceSha','windowDays'],'release reference')
  if (!validDay(release.liveDay) || typeof release.runId !== 'string' || !/^[1-9]\d{0,19}$/.test(release.runId) ||
      typeof release.sourceSha !== 'string' || !/^[a-f0-9]{40}$/.test(release.sourceSha) ||
      ![7,14,28].includes(release.windowDays)) throw Error('Invalid successful release reference')
  const shift = days => {
    const date=new Date(release.liveDay+'T00:00:00Z')
    date.setUTCDate(date.getUTCDate()+days)
    return date.toISOString().slice(0,10)
  }
  const windows={before:{start:shift(-release.windowDays),end:shift(-1)},after:{start:shift(1),end:shift(release.windowDays)}}
  if(Object.values(windows).some(w=>!validDay(w.start)||!validDay(w.end))) throw Error('Invalid release window dates')
  return {day:release.liveDay,windows,reference:{...release}}
}
export function summarizeAffiliateReleaseComparison(data) {
  validateKeys(data,['before','after','release'],'release comparison')
  const {day,windows,reference}=resolveReleaseWindows(data.release)
  const parse=(key)=>{
    const input=data[key], window=windows[key]
    if(input==null) return {window,report:null,reason:'not-collected'}
    validateKeys(input,['start','end','timezone','asOfDate','ga4SettledThrough','a8SettledThrough','gscSettledThrough','adsenseSettledThrough','operatingCostSettledThrough','definitionIds','report'],'release window')
    const definitionIds=input.definitionIds
    if(definitionIds!=null) {
      validateKeys(definitionIds,monthlySources,'release source definitions')
      for(const value of Object.values(definitionIds)) if(value!=null && (typeof value!=='string'||!definitionIdPattern.test(value))) throw Error('Invalid release source definition')
    }
    if(input.start!==window.start || input.end!==window.end || input.timezone!=='Asia/Tokyo' || !validDay(input.asOfDate)) throw new Error('Unexpected window or timezone')
    if(input.asOfDate<=window.end) return {window,report:null,reason:'window-not-complete'}
    for(const field of ['ga4SettledThrough','a8SettledThrough','gscSettledThrough','adsenseSettledThrough','operatingCostSettledThrough']) {
      if(input[field]!=null && (!validDay(input[field]) || input[field]>=input.asOfDate)) throw new Error('Invalid source settlement date')
    }
    if(input.report?.site!=='carvista.jp'||input.report?.period!==(reference ? window.end.slice(0,7) : '2026-12')) throw new Error('Unexpected report scope')
    const settled=field=>input[field]!=null && input[field]>=window.end
    // Discard unsettled source rows, not merely the aggregate, so incomplete
    // partner totals cannot be mistaken for measured results in the breakdown.
    const ga4Ready=settled('ga4SettledThrough'), a8Ready=settled('a8SettledThrough'), gscReady=settled('gscSettledThrough')
    const adsenseReady=settled('adsenseSettledThrough'), operatingCostReady=settled('operatingCostSettledThrough')
    if(input.report.monthlyCoverage!=null) throw Error('Calendar month coverage cannot establish a release window')
    for(const field of ['managedVisibility','legacyVisibility']) if (input.report[field] && (input.report[field].start!==window.start || input.report[field].end!==window.end)) throw Error(field+' window mismatch')
    const report=summarizeMonthlyKpi({...input.report,
      managedVisibility:ga4Ready?input.report.managedVisibility:null,
      legacyVisibility:ga4Ready?input.report.legacyVisibility:null,
      pageViews:ga4Ready?input.report.pageViews:null,
      ga4Users:ga4Ready?input.report.ga4Users:null,
      gscClicks:gscReady?input.report.gscClicks:null,
      gscImpressions:gscReady?input.report.gscImpressions:null,
      gscAveragePosition:gscReady?input.report.gscAveragePosition:null,
      ga4AffiliateRows:ga4Ready?input.report.ga4AffiliateRows:null,
      ga4ExportComplete:ga4Ready&&input.report.ga4ExportComplete===true,
      a8Programs:a8Ready?input.report.a8Programs:null,
      a8ExportComplete:a8Ready&&input.report.a8ExportComplete===true,
      adsenseConfirmedYen:adsenseReady?input.report.adsenseConfirmedYen:null,
      operatingCostYen:operatingCostReady?input.report.operatingCostYen:null})
    // This is an equal-length release window, not a calendar-month report.
    delete report.monthlyCoverage
    report.netConfirmedYen=confirmedNet(report.a8ConfirmedYen,report.adsenseConfirmedYen,report.operatingCostYen)
    return {window,report,reason:null,definitionIds:definitionIds??null,settled:{ga4:ga4Ready,a8:a8Ready,gsc:gscReady,adsense:adsenseReady,operatingCost:operatingCostReady}}
  }
  const before=parse('before'), after=parse('after')
  const keys=['pageViews','ga4Users','gscClicks','gscImpressions','gscAveragePosition','gscCtr','ga4ClickEvents','ga4AffiliateEventsPerPageView','a8Clicks','a8Impressions','a8ReportedCtr','a8PeriodConfirmedYenPerClick','a8Generated','a8GeneratedYen','a8Confirmed','a8ConfirmedYen','adsenseConfirmedYen','operatingCostYen','netConfirmedYen']
  const comparableSources=Object.fromEntries(monthlySources.map(source=>[source,
    before.settled?.[source]===true && after.settled?.[source]===true &&
    before.definitionIds?.[source]!=null && before.definitionIds[source]===after.definitionIds?.[source]]))
  const changes=Object.fromEntries(keys.map(key=>[key,
    (reference && !monthlyMetricSources[key]?.every(source=>comparableSources[source])) ||
    before.report?.[key]==null||after.report?.[key]==null?null:after.report[key]-before.report[key]]))
  return {site:'carvista.jp',releaseDay:day,timezone:'Asia/Tokyo',before,after,changes,
    releaseReference:reference,comparisonMode:reference?'release-pinned-matching-definitions':'historical-december-17',
    comparableSources:reference?comparableSources:null,
    caveat:'Equal full-day periods excluding the specified live day; A8 generated/confirmed/denied counts can use an occurrence-date basis and are not click cohorts. No causal or cohort attribution. Release reference and source definitions must be verified against actual published evidence and provider reports; this offline tool does not authenticate them.',outboundRequests:0}
}
