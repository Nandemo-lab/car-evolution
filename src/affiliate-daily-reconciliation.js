// Read-only A8 daily reconciliation. No renderer, ad request, GA4 or A8 calls.
const validDay=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
const safeCount=v=>v===null||(Number.isSafeInteger(v)&&v>=0)
const startMs=s=>Date.parse(s+'T00:00:00Z')
const nextDay=s=>new Date(startMs(s)+86400000).toISOString().slice(0,10)
function sum(rows){
 const present=rows.filter(x=>x!==null)
 const subtotal=present.reduce((a,b)=>a+b,0)
 if(!Number.isSafeInteger(subtotal))throw Error('A8 aggregate overflow')
 return {days:rows.length,observedDays:present.length,observedSubtotal:present.length?subtotal:null,total:rows.length&&present.length===rows.length?subtotal:null}
}
const share=(n,d)=>n!==null&&d>0?n/d:null
// Reported totals are shown even if the period isn't settled. Post-release
// comparison is withheld unless the caller has a confirmed settledThrough date.
export function summarizeDailyA8Exposure(evidence){
 if(evidence?.site!=='https://carvista.jp/')throw Error('Unrecognized media')
 const a=evidence.a8
 const w=a?.requestedWindow
 if(!w||![w.start,w.end,a.latestReleaseDay,a.historicalCutoff].every(validDay)||
    w.start>w.end||a.historicalCutoff>=a.latestReleaseDay||
    a.historicalCutoff<w.start||a.historicalCutoff>w.end||
    (a.settledThrough!==null&&(!validDay(a.settledThrough)||a.settledThrough>w.end))||
    !Array.isArray(a.programs)||a.programs.length===0)throw Error('Invalid A8 evidence window')
 const days=[]
 for(let day=w.start;day<=w.end;day=nextDay(day)){
   if(days.length>=93)throw Error('Use a bounded daily window')
   days.push(day)
 }
 const ids=new Set()
 const firstPostReleaseDay=nextDay(a.latestReleaseDay)
 const fullSettledDays=days.filter(d=>d>=firstPostReleaseDay&&a.settledThrough!==null&&d<=a.settledThrough)
 const programs=a.programs.map(p=>{
   if(typeof p.id!=='string'||!/^s\d{14}$/.test(p.id)||ids.has(p.id)||typeof p.name!=='string'||
      !Array.isArray(p.dailyImpressions)||!Array.isArray(p.dailyClicks)||
      p.dailyImpressions.length!==days.length||p.dailyClicks.length!==days.length||
      !p.dailyImpressions.every(safeCount)||!p.dailyClicks.every(safeCount)||
      !safeCount(p.totalImpressions)||!safeCount(p.totalClicks))throw Error('Invalid A8 program row')
   ids.add(p.id)
   const values=days.map((day,i)=>({day,impressions:p.dailyImpressions[i],clicks:p.dailyClicks[i]}))
   const imp=sum(p.dailyImpressions),clicks=sum(p.dailyClicks)
   if((imp.total!==null&&p.totalImpressions!==null&&imp.total!==p.totalImpressions)||
      (clicks.total!==null&&p.totalClicks!==null&&clicks.total!==p.totalClicks)||
      (p.totalImpressions!==null&&imp.observedSubtotal!==null&&imp.observedSubtotal>p.totalImpressions)||
      (p.totalClicks!==null&&clicks.observedSubtotal!==null&&clicks.observedSubtotal>p.totalClicks))throw Error('A8 totals do not reconcile')
   const earlier=values.filter(r=>r.day<=a.historicalCutoff)
   const settled=values.filter(r=>fullSettledDays.includes(r.day))
   const peaks=[...values].filter(x=>x.impressions!==null&&x.impressions>0).sort((a,b)=>b.impressions-a.impressions||a.day.localeCompare(b.day)).slice(0,2)
   const peaksTotal=peaks.reduce((n,r)=>n+r.impressions,0)
   return {id:p.id,name:p.name,reportedImpressions:p.totalImpressions,reportedClicks:p.totalClicks,dailyCoverage:{impressions:imp,clicks},
      throughHistoricalCutoff:{impressions:sum(earlier.map(x=>x.impressions)),clicks:sum(earlier.map(x=>x.clicks))},
      firstPositiveReportedDay:values.find(x=>x.impressions!==null&&x.impressions>0)?.day??null,
      topTwoReportedDays:peaks,topTwoShareOfReportedImpressions:imp.total!==null?share(peaksTotal,imp.total):null,
      postReleaseSettled:{impressions:sum(settled.map(x=>x.impressions)),clicks:sum(settled.map(x=>x.clicks)),
        ctr:fullSettledDays.length?share(sum(settled.map(x=>x.clicks)).total,sum(settled.map(x=>x.impressions)).total):null}}
 })
 const total=sum(programs.map(x=>x.reportedImpressions))
 return {site:evidence.site,window:w,reportTotals:total,latestReleaseDay:a.latestReleaseDay,firstPostReleaseDay,settledThrough:a.settledThrough,
   fullSettledDays,comparisonStatus:fullSettledDays.length?'settled-window-available-review-coverage':'no-settled-full-post-release-days',
   programs:programs.map(x=>({...x,shareOfReportedImpressions:total.total!==null?share(x.reportedImpressions,total.total):null})),
   historicalGsc:evidence.gscHistorical??null,
   note:'Do not compare A8 material impressions with GA4 dwell events, GSC clicks or unique viewers. First positive report day is not the publication date. Program concentration and historical traffic do not prove a tracking failure, bot traffic, conversion or revenue.',externalAdRequests:0}
}
