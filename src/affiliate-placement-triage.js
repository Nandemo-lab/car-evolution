// Offline, aggregate-only operational review. This never enables an ad,
// emits an event, visits a partner link, or forecasts conversion.
const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
const path = s => typeof s === 'string' && /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(s)
const partner = s => typeof s === 'string' && /^[a-z0-9_-]{1,40}$/.test(s)
const slots = ['car-before-back-home','comparison-before-more','guide-decision']
const devices = ['mobile','desktop','tablet','unknown']
const count = n => n === null || Number.isSafeInteger(n) && n >= 0
const nonzero = n => Number.isSafeInteger(n) && n > 0
function fields(obj, keys, label) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) ||
      Object.keys(obj).some(k => !keys.includes(k))) throw Error('Invalid '+label+' fields')
}
const placementKey = r => [r.partner,r.pagePath,r.slot].join('|')
const viewKey = r => [r.pagePath,r.device].join('|')
const eventKey = r => [placementKey(r),r.device].join('|')
const rate = (n,d) => n != null && d > 0 ? n/d : null

function sourceStatus(source, start, end) {
  if (source == null) return 'unavailable'
  fields(source,['start','end','timezone','asOfDate','settledThrough','complete','definitionId','rows'],'source')
  if (![source.start,source.end,source.asOfDate,source.settledThrough].every(day) ||
      source.start>source.end || source.settledThrough>=source.asOfDate ||
      typeof source.complete!=='boolean' || !Array.isArray(source.rows) ||
      typeof source.definitionId!=='string' || !/^[a-z0-9][a-z0-9_.-]{0,79}$/.test(source.definitionId)) throw Error('Invalid source evidence')
  if (source.start!==start || source.end!==end || source.timezone!=='Asia/Tokyo') return 'window-mismatch'
  if (!source.complete) return 'incomplete-export'
  if (source.asOfDate<=end || source.settledThrough<end) return 'not-settled'
  return 'ready'
}

// Preserve partial coverage instead of converting missing rows into zero.
function coverage(values) {
  const observed=values.filter(n=>n!==null)
  const subtotal=observed.reduce((sum,n)=>sum+n,0)
  if(!Number.isSafeInteger(subtotal)) throw Error('Aggregate count exceeds safe integer')
  return {expected:values.length,observed:observed.length,observedSubtotal:observed.length?subtotal:null,
    total:observed.length===values.length?subtotal:null}
}
function placementCoverage(rows) {
  const unique=new Map()
  for(const row of rows) unique.set(viewKey(row),row.pageViews)
  return {uniquePageDeviceViews:coverage([...unique.values()]),
    dwellEvents:coverage(rows.map(r=>r.dwellEvents)),clickEvents:coverage(rows.map(r=>r.clickEvents)),
    reviewCounts:Object.fromEntries([...new Set(rows.map(r=>r.review))].sort().map(review=>[review,rows.filter(r=>r.review===review).length]))}
}

function classify(pv, dwell, clicks, minPV, minDwell) {
  if (pv === null) return 'page-traffic-unverified'
  if (dwell === null || clicks === null) return 'measurement-unverified'
  if (pv === 0 && (dwell > 0 || clicks > 0)) return 'reconcile-event-and-page-scope'
  if (pv === 0) return 'zero-observed-page-views'
  if (clicks > 0) return dwell === 0 ? 'click-before-dwell-possible' : 'click-observed'
  if (pv < minPV) return 'small-page-traffic-sample'
  if (dwell === 0) return 'review-placement-or-measurement'
  if (dwell < minDwell) return 'small-dwell-sample-review-placement'
  return 'review-intent-copy-and-placement'
}

// Each source must describe the SAME complete settled days. Only the exact
// confirmed release inventory is joined. Missing rows are unknown even in a
// complete export; only explicitly verified zero rows count as zero.
export function triageAffiliatePlacements(input) {
  fields(input,['site','start','end','release','traffic','visibility','siteTraffic','reviewThresholds'],'report')
  const {start,end,release,traffic,visibility,siteTraffic}=input
  if(input.site!=='carvista.jp' || !day(start) || !day(end) || start>end) throw Error('Invalid CarVista window')
  fields(release,['sourceSha','runId','liveDay','stableThrough','placements'],'release')
  if(typeof release.sourceSha!=='string'||!/^[a-f0-9]{40}$/.test(release.sourceSha)||
      typeof release.runId!=='string'||!/^\d+$/.test(release.runId)||
      !day(release.liveDay)||!day(release.stableThrough)||release.liveDay>=start||
      release.stableThrough<end||!Array.isArray(release.placements)||!release.placements.length) throw Error('Invalid stable release evidence')
  const inventory=new Map(), pages=new Set()
  for(const r of release.placements) {
    fields(r,['partner','pagePath','slot'],'placement')
    if(!partner(r.partner)||!path(r.pagePath)||!slots.includes(r.slot)||inventory.has(placementKey(r))) throw Error('Invalid or duplicate placement')
    inventory.set(placementKey(r),r)
    pages.add(r.pagePath)
  }
  const thresholds=input.reviewThresholds??{minPageViews:20,minDwellEvents:20}
  fields(thresholds,['minPageViews','minDwellEvents'],'review thresholds')
  if(!nonzero(thresholds.minPageViews)||!nonzero(thresholds.minDwellEvents)) throw Error('Invalid review thresholds')
  const trafficStatus=sourceStatus(traffic,start,end), visibilityStatus=sourceStatus(visibility,start,end)
  const siteTrafficStatus=sourceStatus(siteTraffic,start,end)
  const siteViews=new Map()
  for(const r of siteTraffic?.rows??[]) {
    fields(r,['device','pageViews'],'site traffic row')
    if(!devices.includes(r.device)||!count(r.pageViews)||siteViews.has(r.device)) throw Error('Invalid or duplicate site traffic row')
    siteViews.set(r.device,r.pageViews)
  }
  const views=new Map(), events=new Map()
  for(const r of traffic?.rows??[]) {
    fields(r,['pagePath','device','pageViews'],'traffic row')
    if(!pages.has(r.pagePath)||!devices.includes(r.device)||!count(r.pageViews)||views.has(viewKey(r))) throw Error('Invalid, out-of-scope or duplicate traffic row')
    views.set(viewKey(r),r.pageViews)
  }
  for(const r of visibility?.rows??[]) {
    fields(r,['partner','pagePath','slot','device','dwellEvents','clickEvents'],'visibility row')
    if(!inventory.has(placementKey(r))||!devices.includes(r.device)||!count(r.dwellEvents)||!count(r.clickEvents)||events.has(eventKey(r))) throw Error('Invalid, out-of-scope or duplicate visibility row')
    events.set(eventKey(r),r)
  }
  const rows=[]
  for(const placement of inventory.values()) for(const device of devices) {
    const key={...placement,device}
    const pv=trafficStatus==='ready'?views.get(viewKey(key))??null:null
    const event=visibilityStatus==='ready'?events.get(eventKey(key)):null
    const dwell=event?.dwellEvents??null, clicks=event?.clickEvents??null
    rows.push({...key,pageViews:pv,dwellEvents:dwell,clickEvents:clicks,
      dwellEventsPerPageView:rate(dwell,pv),clickEventsPerDwellEvent:rate(clicks,dwell),clickEventsPerPageView:rate(clicks,pv),
      review:classify(pv,dwell,clicks,thresholds.minPageViews,thresholds.minDwellEvents)})
  }
  rows.sort((a,b)=>(b.pageViews??-1)-(a.pageViews??-1)||eventKey(a).localeCompare(eventKey(b),'en'))
  const all=placementCoverage(rows)
  const sitePageViews=coverage(devices.map(device=>siteTrafficStatus==='ready'?siteViews.get(device)??null:null))
  const samePvDefinition=trafficStatus==='ready'&&siteTrafficStatus==='ready'&&traffic.definitionId===siteTraffic.definitionId
  const byDevice=Object.fromEntries(devices.map(device=>{
    const value=placementCoverage(rows.filter(r=>r.device===device))
    const sitePV=siteTrafficStatus==='ready'?siteViews.get(device)??null:null
    const placementPV=value.uniquePageDeviceViews.total
    const scopeMismatch=samePvDefinition&&sitePV!==null&&placementPV!==null&&placementPV>sitePV
    return [device,{...value,sitePageViews:sitePV,scopeMismatch,
      placementPageViewShare:samePvDefinition&&!scopeMismatch&&sitePV>0&&placementPV!==null?placementPV/sitePV:null}]
  }))
  const mismatch=Object.values(byDevice).some(x=>x.scopeMismatch)
  const byPartner=Object.fromEntries([...new Set(rows.map(r=>r.partner))].sort().map(key=>[key,placementCoverage(rows.filter(r=>r.partner===key))]))
  const pagePV=all.uniquePageDeviceViews.total
  const sitePV=sitePageViews.total
  const placementPageViewShare=samePvDefinition&&!mismatch&&sitePV>0&&pagePV!==null&&pagePV<=sitePV?pagePV/sitePV:null
  return {site:input.site,start,end,sourceSha:release.sourceSha,runId:release.runId,
    sourceStatus:{traffic:trafficStatus,visibility:visibilityStatus,siteTraffic:siteTrafficStatus},placementCount:inventory.size,
    coverage:{all,sitePageViews,samePvDefinition,scopeMismatch:mismatch,placementPageViewShare,byDevice,byPartner},
    reviewThresholds:{...thresholds},rows,
    caveat:'GA4の同一期間集計のみ。PVは同一ページの枠で重複するため枠別PVを合算しない。視認イベントはA8表示・ユニーク露出・CTRではない。クリックは視認判定前にも発生する。判定は調査順序の目安で、需要不足、計測故障、成約または原因を断定しない。',outboundRequests:0}
}
