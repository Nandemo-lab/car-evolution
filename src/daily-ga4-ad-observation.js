// Freeze exact reviewed 64-placement inventory. This file does not render ads.
export const DAILY_AD_SCOPE='carvista-1018-64-20261220'
export const DAILY_AD_HOST='carvista.jp'
export const DAILY_AD_GA4_PROPERTY='549213202'
export const DAILY_AD_DEFINITION='ga4-64-canonical-host-path-partner-date-v2'
const groups = [
  {
    "partner": "a8_s00000014380003",
    "ga4Partner": "a8_s00000014380003",
    "paths": [
      "/cars/noah.html",
      "/cars/tanto.html",
      "/cars/voxy.html",
      "/freed-gb5-used-check.html",
      "/inspection-before-replacement-repair-or-sell.html",
      "/legacy-bp5-levorg-vn-wagon-replacement.html",
      "/noah-70-used-check.html",
      "/noah-80-vs-90.html",
      "/repair-before-selling-car-as-is-replacement-cost.html",
      "/sienta-10-seats-used-check.html",
      "/tanto-la600s-vs-la650s.html",
      "/voxy-80-zenki-kouki.html"
    ],
    "viewEvents": [
      "view_legacy_affiliate",
      "view_managed_affiliate"
    ],
    "clickEvent": "click_vehicle_valuation"
  },
  {
    "partner": "a8_s00000001263004",
    "ga4Partner": "a8_idom_stock_inquiry_04_0916",
    "paths": [
      "/alphard-30-2015-vs-2018-v6-eight-speed-used.html",
      "/alphard-40-z-2025-gas-hev-used-five-year-cost.html",
      "/aqua-nhp10-2011-l-vs-s-ff-used-value.html",
      "/corollacross-2026-z-adventure-exterior-used.html",
      "/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html",
      "/cx5-kf-2023-xd-smart-mt-vs-proactive-at-ff-used.html",
      "/freed-2024-seats-used-check.html",
      "/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html",
      "/levorg-vm-vn-eyesight-x-used.html",
      "/n-box-jf1-used-check.html",
      "/n-box-jf3-used-check.html",
      "/n-box-jf5-used-check.html",
      "/nbox-jf1-2015-turbo-slide-rear-seat-used.html",
      "/nbox-jf3-2017-g-ex-na-vs-turbo-ff-used.html",
      "/noah-70-2010-x-l-selection-hid-4wd-used.html",
      "/noah-80-2019-x-eight-vs-si-wxb2-eight-used.html",
      "/noah-80-used-check.html",
      "/noah-voxy-80-used-compare.html",
      "/noah-voxy-90-used-check.html",
      "/prius-30-50-used-check.html",
      "/prius-phv-2017-four-vs-2019-five-seat-used.html",
      "/rav4-50-2019-three-awd-systems-used-choice.html",
      "/rav4-50-x-gas-ff-vs-4wd-used.html",
      "/roomy-2016-gs-ff-4wd-used-choice.html",
      "/roomy-2020-custom-gt-ff-vs-g-4wd-used.html",
      "/roomy-solio-family-compare.html",
      "/serena-c27-c28-propilot-used-check.html",
      "/serena-c27-powertrain-used-check.html",
      "/serena-c28-seats-check.html",
      "/sienta-170-funbase-used-check.html",
      "/sienta-freed-family-compare.html",
      "/solio-family-used-check.html",
      "/spacia-mk53s-used-check.html",
      "/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html",
      "/spacia-mk94s-family-used-check.html",
      "/stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used.html",
      "/stepwgn-rp-family-used-check.html",
      "/stepwgn-rp3-2020-modulox-seven-eight-seat-used.html",
      "/tanto-la650-delicamini-b3-used-family.html",
      "/used-car-estimate-repair-warranty-total.html",
      "/vitz-130-2017-hybrid-f-vs-yaris-210-2020-hybrid-g-used.html",
      "/voxy-70-2011-kirameki2-vs-2013-kiramekiz-used.html",
      "/voxy-80-2019-zs-vs-kirameki2-eight-power-door-repair.html",
      "/voxy-80-used-check.html",
      "/voxy-80-zs-seven-eight-seats-used.html",
      "/voxy-90-grade-seats-check.html",
      "/voxy80-serena-c27-family-compare.html",
      "/yaris-2020-g-15-six-mt-vs-cvt-used.html"
    ],
    "viewEvents": [
      "view_managed_affiliate"
    ],
    "clickEvent": "click_used_car_search"
  },
  {
    "partner": "a8_s00000000352007",
    "ga4Partner": "a8_s00000000352007",
    "paths": [
      "/car-tax-insurance-maintenance-budget.html",
      "/used-car-delivery-cash-optional-insurance-loan.html",
      "/second-car-household-first-year-overlapping-cost.html",
      "/seven-seat-compact-vs-minivan-total-budget.html"
    ],
    "viewEvents": [
      "view_managed_affiliate"
    ],
    "clickEvent": "click_auto_insurance_quote"
  }
]
export const DAILY_AD_GROUPS = Object.freeze(groups.map(g=>Object.freeze({...g,paths:Object.freeze(g.paths),viewEvents:Object.freeze(g.viewEvents)})))
const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const next=x=>new Date(Date.parse(x+'T00:00:00Z')+86400000).toISOString().slice(0,10)
const count=n=>Number.isSafeInteger(n)&&n>=0
const inList=(fieldName,values)=>({filter:{fieldName,inListFilter:{values,caseSensitive:true}}})
const and=(...expressions)=>({andGroup:{expressions}})
export function validateDailyAdRequest(window,asOfDate,settledThrough){
 if(!window||!day(window.start)||!day(window.end)||window.start>window.end||!day(asOfDate)||window.end>=asOfDate||
   (Date.parse(window.end)-Date.parse(window.start))/86400000>=90||!day(settledThrough)||settledThrough>=asOfDate||window.end>settledThrough)throw Error('Exact completed GA4 daily window and verified settlement cutoff required')
}
// Only bounded, unthresholded daily reports with exact property timezone are
// usable. An absent row is unknown even when the rest of the report is valid.
function dailyValues(report,metric,window){
 const values=new Map()
 if(report?.status!=='retrieved'||report.rowsTruncated!==false||!Array.isArray(report.rows)||report.rowCount!==report.rows.length||
    report.quality?.timezone!=='Asia/Tokyo'||report.quality.thresholded!==false||report.quality.dataLossFromOtherRow!==false||report.quality.samplingMetadataPresent!==false)return values
 for(const r of report.rows){
  const k=r.keys?.[0]
  if(r.keys?.length!==1||typeof k!=='string'||!/^\d{8}$/.test(k)||!count(r.values?.[metric]))return new Map()
  const d=k.slice(0,4)+'-'+k.slice(4,6)+'-'+k.slice(6)
  if(!day(d)||d<window.start||d>window.end||values.has(d))return new Map()
  values.set(d,r.values[metric])
 }
 return values
}
export async function collectDailyGa4AdObservation({run,window,asOfDate,settledThrough,partnerRegistered}){
 validateDailyAdRequest(window,asOfDate,settledThrough)
 if(typeof run!=='function'||typeof partnerRegistered!=='boolean')throw Error('Existing read-only GA4 runner and metadata required')
 const reportGroups=[]
 for(const g of DAILY_AD_GROUPS){
   // The same path can also exist on preview/Worker or unrelated hosts.
   // Count only the canonical production hostname, never a test host.
   const path=and(inList('hostName',[DAILY_AD_HOST]),inList('pagePath',g.paths))
   const pv=await run(window,['date'],['screenPageViews'],path)
   const attribution=eventNames=>and(path,inList('eventName',eventNames),inList('customEvent:partner',[g.ga4Partner]))
   const dwell=partnerRegistered?await run(window,['date'],['eventCount'],attribution(g.viewEvents)):null
   const clicks=partnerRegistered?await run(window,['date'],['eventCount'],attribution([g.clickEvent])):null
   reportGroups.push({partner:g.partner,pv:dailyValues(pv,'screenPageViews',window),dwell:dailyValues(dwell,'eventCount',window),clicks:dailyValues(clicks,'eventCount',window)})
 }
 const days=[]
 for(let d=window.start;d<=window.end;d=next(d)){
  const programs=reportGroups.map(g=>({partner:g.partner,adPageViews:g.pv.get(d)??null,dwellEvents:g.dwell.get(d)??null,clickEvents:g.clicks.get(d)??null}))
  days.push({day:d,ga4:{definitionId:DAILY_AD_DEFINITION,settledThrough,complete:programs.every(g=>count(g.adPageViews)&&count(g.dwellEvents)&&count(g.clickEvents)),programs}})
 }
 return {site:DAILY_AD_HOST,ga4Property:DAILY_AD_GA4_PROPERTY,scopeId:DAILY_AD_SCOPE,window,timezone:'Asia/Tokyo',partnerRegistered,days,status:days.every(r=>r.ga4.complete)?'reported-daily-rows-complete':'hold-missing-or-unreconciled-daily-rows',
    note:'Canonical CarVista hostname, exact 64 approved placement paths and registered GA4 partner filtered per program. These are provider event counts, not human views. Confirm actual daily production and ad scope separately; never assume missing or thresholded rows are zeros. No ad requests; A8 and guard records require separate verified evidence.'}
}
