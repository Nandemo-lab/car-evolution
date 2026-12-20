// A bounded editorial queue for the complete measured entry list, including
// high-traffic pages that the slug-based affiliate classifier cannot classify.
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {measuredAffiliatePriority} from './affiliate-measured-priority.mjs'
import {pathsFromSitemap} from '../src/affiliate-planning.js'
const programs={purchase:'approvedPurchasePaths',valuation:'approvedValuationPaths',insurance:'approvedInsurancePaths'}
const actions=['observe-existing-placement','candidate-contextual-link','observe-existing-contextual-link','independent-editorial-review','navigation-only']
const intents=['model-overview','generation-comparison','purchase-tool','navigation']
const routeStates=['present-in-reviewed-source','candidate-added-not-published']
const text=x=>typeof x==='string'&&!!x.trim()
const sum=rows=>rows.reduce((n,r)=>n+r.pv,0)
const order=(a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])
export function topEntryMonetizationReview(xml,pin,gsc,ga,review){
  // Reuse the previously validated exact publication hash, evidence schema,
  // scoped placement inventory and reconciled GA4 totals.
  const prior=measuredAffiliatePriority(xml,pin,gsc,ga)
  const published=new Set(pathsFromSitemap(xml))
  const memberships=new Map()
  for(const [name,key] of Object.entries(programs))for(const path of pin[key]){
    const values=memberships.get(path)??[];values.push(name);memberships.set(path,values)
  }
  const measured=[...ga.rows].sort(order)
  const top=measured.slice(0,30)
  if(top.some(([path])=>!published.has(path)))throw Error('Top entry outside pinned publication')
  if(review?.site!=='carvista.jp'||!/^([a-f0-9]{40})$/.test(review?.reviewedSourceSha??'')||
     review?.period?.start!==ga.period.start||review?.period?.end!==ga.period.end||
     !Array.isArray(review?.rows)||review.rows.length!==top.length)throw Error('Review scope or period mismatch')
  const explicitDecisions=review.rows.some(r=>r?.placementDecision!==undefined)
  const reviewed=new Map()
  for(const r of review.rows){
    if(!r||reviewed.has(r.path)||!intents.includes(r.intent)||!actions.includes(r.action)||
       !Array.isArray(r.sourceFiles)||!r.sourceFiles.length||r.sourceFiles.some(p=>!text(p)||!/^[-a-z0-9/_.]+\.(?:js|html)$/.test(p)||p.includes('..'))||
       !text(r.reason)||!Array.isArray(r.routes)||r.routes.length>4)throw Error('Invalid review row')
    const placed=memberships.has(r.path)
    if(placed!==(r.action==='observe-existing-placement'))throw Error('Review contradicts pinned placement')
    if((r.action==='navigation-only')!==(r.intent==='navigation'))throw Error('Navigation review mismatch')
    const destinations=new Set()
    for(const route of r.routes){
      if(!route||route.to===r.path||destinations.has(route.to)||!memberships.get(route.to)?.includes(route.program)||
         !routeStates.includes(route.state)||!text(route.reason))throw Error('Invalid or unapproved route')
      destinations.add(route.to)
    }
    if(r.action==='candidate-contextual-link'&&!r.routes.some(x=>x.state==='candidate-added-not-published'))throw Error('Missing proposed route')
    if(r.action==='observe-existing-contextual-link'&&!r.routes.some(x=>x.state==='present-in-reviewed-source'))throw Error('Missing reviewed route')
    if(['navigation-only','independent-editorial-review'].includes(r.action)&&r.routes.length)throw Error('Unjustified route')
    const d=r.placementDecision
    if(explicitDecisions){
      if(placed&&d!==undefined)throw Error('Existing placements cannot be reauthorized by an unplaced review')
      if(!placed&&(!d||d.type!==(r.routes.length?'internal-link-only':'no-ad')||d.directPlacementAuthorized!==false||
        !['navigation','neutral-comparison-tool','generation-identification-then-purchase-review','model-identification-then-use-or-purchase-review'].includes(d.decisionStage)||
        ![d.directPlacementReason,d.userValue,d.intendedPosition,d.disclosure,d.approval].every(text)||
        d.mobileVisibility!=='candidate-specific-browser-qa-required'||(d.type==='no-ad')!==(d.intendedPosition==='none')))throw Error('Invalid individual unplaced-page decision')
    }
    reviewed.set(r.path,r)
  }
  const search=new Map(gsc.rows.map(([path,clicks,impressions,ctrPercent,position])=>[path,{clicks,impressions,ctrPercent,position}]))
  // Selected saved GSC examples carry an explicit editorial observation lock.
  // Absence of a lock in this partial export is NOT permission to edit metadata.
  const lock=gsc.additionalSource
  const lockedPaths=new Set(),alreadyReviewedPaths=new Set()
  if(lock!==undefined){
    if(!lock||!text(lock.path)||!/^([a-f0-9]{40})$/.test(lock.blobSha??'')||
       !Array.isArray(lock.metadataObservationPriorityPaths)||!Array.isArray(lock.existingPurchaseDecisionReviewPaths))throw Error('Invalid saved search review provenance')
    for(const [list,target] of [[lock.metadataObservationPriorityPaths,lockedPaths],[lock.existingPurchaseDecisionReviewPaths,alreadyReviewedPaths]])for(const path of list){
      if(!search.has(path)||lockedPaths.has(path)||alreadyReviewedPaths.has(path))throw Error('Unknown or duplicate saved search review status')
      target.add(path)
    }
  }
  const metadataReviewState=path=>lockedPaths.has(path)?'observe-existing-metadata':alreadyReviewedPaths.has(path)?'existing-purchase-decision-reviewed':'review-history-required'
  const searchQueue=[...search].filter(([,r])=>r.position>=4&&r.position<=20)
    .sort((a,b)=>b[1].impressions-a[1].impressions||a[1].ctrPercent-b[1].ctrPercent||a[0].localeCompare(b[0]))
    .map(([path,r])=>({path,...r,ga4PageViews:ga.rows.find(([p])=>p===path)?.[1]??null,metadataReviewState:metadataReviewState(path),authorizeMetadataEdit:false}))
  const rows=top.map(([path,pv],index)=>{
    const r=reviewed.get(path);if(!r)throw Error('Missing top entry review')
    const gsc=search.get(path)??null
    return {rank:index+1,path,pv,programs:memberships.get(path)??[],organicSearch:gsc,
      position4to20:gsc!==null?gsc.position>=4&&gsc.position<=20:null,metadataReviewState:gsc===null?null:metadataReviewState(path),
      intent:r.intent,action:r.action,placementDecision:r.placementDecision??null,sourceFiles:r.sourceFiles,routes:r.routes,reason:r.reason,authorizePlacement:false}
  })
  const grouped=Object.fromEntries(actions.map(action=>{
    const list=rows.filter(r=>r.action===action)
    return [action,{pages:list.length,pv:sum(list),paths:list.map(r=>r.path)}]
  }))
  const placed=rows.filter(r=>r.programs.length),unplaced=rows.filter(r=>!r.programs.length)
  const unplacedDecisions=explicitDecisions?Object.fromEntries(['internal-link-only','no-ad'].map(type=>{
    const list=unplaced.filter(r=>r.placementDecision.type===type)
    return [type,{pages:list.length,pageViews:sum(list)}]
  })):null
  const pinnedObserved=prior.currentPinnedTraffic.observedPageViewSubtotal
  const coverageScenario=pinnedObserved!==null&&ga.reportedPageViews>0&&pinnedObserved+sum(unplaced)<=ga.reportedPageViews?{
    reportedPinnedPageViews:pinnedObserved,reportedPinnedPageViewShare:pinnedObserved/ga.reportedPageViews,
    hypotheticalIfAllTopUnplacedWerePlaced:pinnedObserved+sum(unplaced),
    hypotheticalShare:(pinnedObserved+sum(unplaced))/ga.reportedPageViews,
    plannedNewDirectPlacements:0,guaranteesExposureOrRevenue:false
  }:null
  const cutoff=rows.at(-1)?.pv??null
  const cutoffTiesOutsideReview=measured.slice(top.length).filter(([,pv])=>pv===cutoff).map(([path,pv])=>({path,pv}))
  return {status:'offline-editorial-review',reviewedSourceSha:review.reviewedSourceSha,productionSourceSha:pin.sourceSha,
    ga4:prior.ga4,gsc:prior.gsc,rankOrder:'GA4 page views descending; path ascending for ties',
    uniquePinnedPages:memberships.size,programMemberships:Object.values(programs).reduce((n,k)=>n+pin[k].length,0),
    overlappingPinnedPaths:[...memberships].filter(([,p])=>p.length>1).map(([path,programs])=>({path,programs})),
    totalReportedPageViews:ga.reportedPageViews,topPages:rows.length,topPageViews:sum(rows),topPlacedPages:placed.length,topPlacedPageViews:sum(placed),
    topUnplacedPages:unplaced.length,topUnplacedPageViews:sum(unplaced),cutoffTiesOutsideReview,grouped,rows,searchQueue,unplacedDecisions,coverageScenario,
    // Intent is editorial evidence, not a score derived from visits. GSC is
    // a separate saved window, and none of these reports proves attribution.
    proposedRoutes:rows.flatMap(r=>r.routes.filter(x=>x.state==='candidate-added-not-published').map(x=>({from:r.path,pv:r.pv,organicSearch:r.organicSearch,...x,authorizePlacement:false}))),
    measuredRouteClicks:null,affiliateExposure:null,adClicks:null,conversion:null,publicationAuthorized:false,outboundAdvertisingRequests:0}
}
async function main(){
 const args=process.argv.slice(2)
 if(args.length!==5)throw Error('Usage: affiliate-top-entry-review sitemap.xml pin.json gsc.json ga4.json review.json')
 const [xml,...rest]=await Promise.all(args.map(a=>readFile(a,'utf8')))
 console.log(JSON.stringify(topEntryMonetizationReview(xml,...rest.map(JSON.parse)),null,2))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch{console.error('Review held: incomplete or inconsistent evidence. No affiliate requests or publication.');process.exitCode=1}
}
