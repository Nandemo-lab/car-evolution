// Offline source-comparison diagnostic. Never loads ad creatives or opens links.
// A8 reported material impressions and GA4 pages are distinct measures.
const day = x => typeof x==='string' && /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  Number.isFinite(Date.parse(x+'T00:00:00Z')) && new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const code=x=>typeof x==='string' && /^[a-z0-9_-]{1,40}$/.test(x)
const count=x=>x===null || Number.isSafeInteger(x)&&x>=0
const keys=(x,list)=>{if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!list.includes(k)))throw Error('Invalid diagnostic aggregate')}
const sum=(x,k)=>x.some(r=>r[k]===null)?null:x.reduce((v,r)=>v+r[k],0)
const ratio=(n,d)=>n===null||d===null||d===0?null:n/d
function period(w){
  keys(w,['start','end','timezone','complete'])
  if(!day(w.start)||!day(w.end)||w.start>w.end||typeof w.timezone!=='string'||!w.timezone||typeof w.complete!=='boolean')throw Error('Invalid source window')
}
export function diagnoseA8Distribution(input){
  keys(input,['expectedPartners','a8','ga4'])
  const {expectedPartners,a8,ga4}=input
  if(!Array.isArray(expectedPartners)||!expectedPartners.length||expectedPartners.some(x=>!code(x))||new Set(expectedPartners).size!==expectedPartners.length)throw Error('Invalid expected partner list')
  keys(a8,['window','programs']);keys(ga4,['window','pageViews','placementPageViews'])
  period(a8.window);period(ga4.window)
  if(!Array.isArray(a8.programs)||!Array.isArray(ga4.placementPageViews)||!count(ga4.pageViews))throw Error('Invalid source totals')
  const a=new Map(),g=new Map()
  for(const r of a8.programs){
    keys(r,['partner','impressions','clicks'])
    if(!expectedPartners.includes(r.partner)||a.has(r.partner)||!count(r.impressions)||!count(r.clicks))throw Error('Invalid A8 program row')
    a.set(r.partner,r)
  }
  for(const r of ga4.placementPageViews){
    keys(r,['partner','pageViews','coverage'])
    if(!expectedPartners.includes(r.partner)||g.has(r.partner)||!count(r.pageViews)||!['historical-page-traffic','same-window-live-placement','unknown'].includes(r.coverage)||r.pageViews!==null&&ga4.pageViews!==null&&r.pageViews>ga4.pageViews)throw Error('Invalid GA4 placement row')
    if(r.coverage==='unknown'&&r.pageViews!==null)throw Error('Unknown placement traffic must be null')
    g.set(r.partner,r)
  }
  const a8Complete=a8.window.complete&&expectedPartners.every(p=>a.has(p))
  const allImpressions=a8Complete?sum([...a.values()],'impressions'):null
  const allClicks=a8Complete?sum([...a.values()],'clicks'):null
  const datesMatch=a8.window.start===ga4.window.start&&a8.window.end===ga4.window.end
  const verifiedZone=z=>{
    if(z!=='UTC'&&!/^[A-Za-z_]+(?:\/[A-Za-z_+-]+)+$/.test(z))return false
    try{new Intl.DateTimeFormat('ja-JP',{timeZone:z});return true}catch{return false}
  }
  const aligned=datesMatch&&verifiedZone(a8.window.timezone)&&a8.window.timezone===ga4.window.timezone&&a8Complete&&ga4.window.complete
  const partners=expectedPartners.map(partner=>{
    const i=a.get(partner)?.impressions??null,c=a.get(partner)?.clicks??null,p=g.get(partner)
    return {partner,a8Impressions:i,a8Clicks:c,a8ImpressionShare:ratio(i,allImpressions),a8ReportedCtr:a8Complete&&c!==null&&i!==null&&c<=i?ratio(c,i):null,
      ga4PlacementPageViews:p?.pageViews??null,placementCoverage:p?.coverage??'unknown',
      ga4PlacementTrafficShare:ga4.window.complete&&p?.pageViews!=null?ratio(p.pageViews,ga4.pageViews):null,
      a8ReportedImpressionsPerGa4SitePageView:aligned?ratio(i,ga4.pageViews):null}
  })
  const dominantPartner=allImpressions>0?[...partners].sort((a,b)=>b.a8ImpressionShare-a.a8ImpressionShare)[0]:null
  const findings=[]
  if(!a8Complete||allImpressions===null)findings.push('a8-scope-or-impressions-incomplete')
  if(!aligned)findings.push('source-window-or-completeness-not-aligned')
  if(dominantPartner?.a8ImpressionShare>=.95)findings.push('a8-reported-impressions-concentrated')
  if(aligned&&partners.some(p=>p.a8ReportedImpressionsPerGa4SitePageView>1))findings.push('a8-impressions-exceed-ga4-site-pageview-count')
  if(partners.some(p=>p.placementCoverage!=='same-window-live-placement'))findings.push('actual-live-placement-traffic-not-established')
  return {a8Window:a8.window,ga4Window:ga4.window,a8Complete,datesMatch,aligned,allImpressions,allClicks,
    a8ReportedCtr:allClicks!==null&&allImpressions!==null&&allClicks<=allImpressions&&partners.every(p=>p.a8Clicks!==null&&p.a8Impressions!==null&&p.a8Clicks<=p.a8Impressions)?ratio(allClicks,allImpressions):null,
    dominantPartner:dominantPartner?.partner??null,dominantShare:dominantPartner?.a8ImpressionShare??null,partners,findings,
    conclusion:'Reported concentration and traffic disparity are diagnostic leads only. No true-exposure CTR, attribution, fraud or instrumentation-fault conclusion. Check dates, material definitions, rollouts and qualified GA4 exposure.'}
}
