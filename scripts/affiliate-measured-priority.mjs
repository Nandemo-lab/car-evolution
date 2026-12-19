// Offline planning: current pin membership + historical page traffic, not ad
// exposure, attributable clicks or conversion. No network or publish action.
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {pathsFromSitemap,reviewIntent} from '../src/affiliate-planning.js'
import {affiliateContextRouteReview} from './affiliate-context-route-review.mjs'
const validDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const canonical=x=>x==='/'||typeof x==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(x)
const count=x=>Number.isSafeInteger(x)&&x>=0
function pageRows(ga){
  if(ga?.site!=='carvista.jp'||ga.sourceMethod!=='manual-management-interface'||typeof ga.source!=='string'||
    !ga.source.trim()||!validDay(ga.period?.start)||!validDay(ga.period?.end)||ga.period.start>ga.period.end||
    !validDay(ga.observedDateJst)||ga.observedDateJst<=ga.period.end||ga.returnedAllDisplayedRows!==true||
    ga.missingRowsAreZero!==false||typeof ga.settled!=='boolean'||!Array.isArray(ga.rows)||
    !count(ga.reportedRowCount)||ga.rows.length!==ga.reportedRowCount||!count(ga.reportedPageViews))throw Error('Invalid page report evidence')
  const rows=new Map()
  for(const r of ga.rows){
    if(!Array.isArray(r)||r.length!==2||!canonical(r[0])||!count(r[1])||rows.has(r[0]))throw Error('Invalid page view row')
    rows.set(r[0],r[1])
  }
  const sum=[...rows.values()].reduce((a,b)=>a+b,0)
  if(!count(sum)||sum!==ga.reportedPageViews)throw Error('GA4 report total does not reconcile')
  return rows
}
const pinKeys={purchase:'approvedPurchasePaths',valuation:'approvedValuationPaths',insurance:'approvedInsurancePaths'}
function subtotal(paths,views){
  const visible=paths.filter(p=>views.has(p))
  return {paths:paths.length,reportedPaths:visible.length,unreportedPaths:paths.length-visible.length,
    observedPageViewSubtotal:visible.length?visible.reduce((n,p)=>n+views.get(p),0):null}
}
export function measuredAffiliatePriority(xml,pin,gsc,ga){
  const reviewed=affiliateContextRouteReview(xml,pin,gsc) // exact hash, approved routes and GSC validation
  const paths=pathsFromSitemap(xml),ids=new Set(paths),views=pageRows(ga)
  const gscRows=new Map(gsc.rows.map(([path,clicks,impressions,ctrPercent,position])=>[path,{clicks,impressions,ctrPercent,position}]))
  const pinned=new Map()
  for(const [program,key] of Object.entries(pinKeys))for(const path of pin[key]){
    const programs=pinned.get(path)??[]
    programs.push(program);pinned.set(path,programs)
  }
  const routes=new Map()
  for(const route of reviewed.reviewed){
    const list=routes.get(route.to)??[]
    list.push({from:route.from,linkState:route.linkState,ga4PageViews:views.get(route.from)??null,organicSearch:route.organicSearch})
    routes.set(route.to,list)
  }
  const raw=paths.map(path=>({path,intent:reviewIntent(path)})).filter(x=>x.intent!==null)
  const candidatePaths=new Set(raw.map(x=>x.path))
  const rows=[...raw,...[...pinned.keys()].filter(path=>!candidatePaths.has(path)).map(path=>({path,intent:null}))].map(({path,intent})=>{
    const programs=pinned.get(path)??[],ga4PageViews=views.get(path)??null,organicSearch=gscRows.get(path)??null,upstream=routes.get(path)??[]
    // A route from a measured page is a lead for editorial review; it is not
    // a measured referral or the target's own traffic.
    const linkedUpstreamMax=upstream.length?Math.max(-1,...upstream.map(x=>x.ga4PageViews??-1)): -1
    const priority=programs.length
      ? ga4PageViews>0?'existing-placement-with-observed-page-traffic':linkedUpstreamMax>0?'existing-placement-contextual-link-review':'existing-placement-evidence-missing'
      : ga4PageViews>0||organicSearch?.impressions>0?'unplaced-editorial-review-with-traffic':'unplaced-editorial-review-unmeasured'
    return {path,intent,programs,ga4PageViews,organicSearch,upstream,upstreamMaxPageViews:linkedUpstreamMax<0?null:linkedUpstreamMax,priority,authorizePlacement:false}
  }).sort((a,b)=>(b.ga4PageViews??-1)-(a.ga4PageViews??-1)||(b.upstreamMaxPageViews??-1)-(a.upstreamMaxPageViews??-1)||(b.organicSearch?.impressions??-1)-(a.organicSearch?.impressions??-1)||a.path.localeCompare(b.path))
  const currentPinnedPaths=[...pinned.keys()]
  const observedOutsideSitemap=[...views].filter(([p])=>!ids.has(p))
  return {status:'offline-editorial-priority',site:ga.site,sourceSha:pin.sourceSha,urlCount:paths.length,
    ga4:{period:ga.period,observedDateJst:ga.observedDateJst,reportedRowCount:ga.reportedRowCount,reportedPageViews:ga.reportedPageViews,settled:ga.settled},
    gsc:{period:gsc.period,measuredPages:gsc.rows.length},windowsAreComparedForConversion:false,
    candidateCount:raw.length,classifiedCounts:Object.fromEntries([...new Set(raw.map(x=>x.intent.category))].sort().map(k=>[k,raw.filter(x=>x.intent.category===k).length])),
    candidateTraffic:subtotal([...candidatePaths],views),
    currentPinnedTraffic:subtotal(currentPinnedPaths,views),
    programHistoricalPageTraffic:Object.fromEntries(Object.entries(pinKeys).map(([key,p])=>[key,subtotal(pin[p],views)])),
    observedOutsideSitemap, rows, missingRowsAreZero:false, contractVerified:false, affiliateExposure:null, attributedClicks:null, conversions:null, publicationAuthorized:false, outboundAdvertisingRequests:0}
}
async function main(){
 const args=process.argv.slice(2)
 if(args.length!==4)throw Error('Usage: affiliate-measured-priority sitemap.xml pin.json gsc-route-evidence.json ga4-page-evidence.json')
 const [xml,pin,gsc,ga]=await Promise.all(args.map(x=>readFile(x,'utf8')))
 console.log(JSON.stringify(measuredAffiliatePriority(xml,JSON.parse(pin),JSON.parse(gsc),JSON.parse(ga)),null,2))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch{console.error('Priority review held: missing or inconsistent saved evidence. No ad or production changes.');process.exitCode=1}
}
