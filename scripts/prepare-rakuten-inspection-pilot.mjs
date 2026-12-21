// Offline preparation only. No network, source mutation, placement activation,
// deployment, URL submission or real clicks. Use exact previously verified path
// set, then require fresh protected release-specific evidence before activation.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {managedCampaigns,approvedValuationPages} from '../src/affiliate.js'
import {selectManagedAffiliate,managedAffiliatePlaceholder,managedAffiliateHtml,managedAffiliateClickDetails} from '../src/managed-affiliate.js'
import {DAILY_AD_GROUPS,DAILY_AD_SCOPE} from '../src/daily-ga4-ad-observation.js'
const doc=name=>JSON.parse(readFileSync(new URL('../docs/operations/'+name,import.meta.url),'utf8'))
const pinned=doc('rakuten-pilot-pinned-public-paths-20261221.json')
const pilot=doc('rakuten-car-inspection-pilot-20261220.json')
const lock=doc('seo-growth-27-lock-review-20261220.json').lockReview.map(x=>x.path)
const held=doc('phase-v-1018-night-fixed-selection.json').deferred
const reviewed=doc('rakuten-inspection-measured-entry-review-20261221.json')
const pathHash='98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6'
const previous='c8c691e7fc47df0e4b6baa8b8884818553fa29d0'
const sha=s=>createHash('sha256').update(s).digest('hex')
const pathOf=p=>typeof p==='string'&&(p==='/'||/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?\.html$/.test(p))
export function prepareRakutenInspectionPilot({evidence=pinned,now}={}){
 assert(Number.isFinite(now),'explicit review time required')
 assert.equal(evidence.site,'carvista.jp');assert.equal(evidence.sourceSha,previous)
 assert.equal(evidence.pathCount,1018);assert.equal(evidence.pathHash,pathHash)
 assert(Array.isArray(evidence.paths)&&evidence.paths.length===1018&&new Set(evidence.paths).size===1018&&evidence.paths.every(pathOf),'invalid public paths')
 const paths=new Set(evidence.paths)
 assert.equal(sha([...paths].sort().join('\n')+'\n'),pathHash,'public scope digest mismatch')
 assert.equal(held.length,25);assert.equal(new Set(held).size,25)
 assert(held.every(p=>!paths.has(p)),'held path leaked')
 assert.equal(lock.length,27);assert.equal(new Set(lock).size,27);assert(lock.every(p=>paths.has(p)),'SEO lock missing')
 assert(!managedCampaigns.inspectionQuote&&pilot.productionEnabled===false&&pilot.candidateActivation===false)
 const path=pilot.proposedPilotPath, record=pilot.proposedRecord
 assert.equal(path,'/car-loan-three-five-ten-year-ownership.html')
 assert(paths.has(path)&&!held.includes(path)&&!lock.includes(path),'pilot not eligible in historical public scope')
 assert.deepEqual(record.scope,{paths:[path],autoIntents:[]})
 assert.equal(pilot.payoutJpy,750);assert.equal(record.creativeHtml,pilot.creativeHtml)
 assert.equal(pilot.selfUse,'prohibited');assert.equal(record.approvedMat,pilot.approvedMat)
 assert.equal(record.partner,'a8_s00000023648003')
 const oldInventory=DAILY_AD_GROUPS.flatMap(g=>g.paths.map(p=>({path:p,partner:g.partner,ga4Partner:g.ga4Partner})))
 assert.equal(oldInventory.length,64);assert.equal(new Set(oldInventory.map(r=>r.path)).size,64)
 assert(oldInventory.every(r=>paths.has(r.path)))
 assert(!oldInventory.some(r=>r.path===path),'pilot would displace existing ad')
 const candidateCampaigns={...managedCampaigns,inspectionQuote:record}
 const opts={now,campaigns:candidateCampaigns}
 const legacy=new Set(approvedValuationPages())
 const old=oldInventory.map(x=>x.path)
 const selected=Array.from(paths,p=>({path:p,offer:selectManagedAffiliate(p,opts)})).filter(x=>x.offer)
 const expected=new Set([...old,path])
 const actual=new Set([...legacy,...selected.map(x=>x.path)])
 assert.equal(actual.size,65,'candidate must be exactly 65 unique placement paths')
 assert.deepEqual([...actual].sort(),[...expected].sort(),'placement mismatch')
 for(const row of oldInventory){
  const original=selectManagedAffiliate(row.path,{now}),next=selectManagedAffiliate(row.path,opts)
  assert.deepEqual(next,original,'changed existing managed placement')
  if(next)assert.equal(next.partner,row.ga4Partner)
  else assert(legacy.has(row.path)&&row.partner==='a8_s00000014380003','missing existing legacy slot')
 }
 const chosen=selectManagedAffiliate(path,opts)
 assert.equal(chosen.key,'inspectionQuote');assert.equal(chosen.creative,pilot.creativeHtml)
 assert.equal(managedAffiliatePlaceholder(path,opts),'<div data-managed-affiliate-root></div>')
 assert.equal(managedAffiliatePlaceholder(path,{now}),'')
 const html=managedAffiliateHtml(path,opts).html
 assert(html.includes('PR・広告。')&&html.includes(pilot.creativeHtml))
 assert.equal(html.split(pilot.creativeHtml).length,2)
 const a={href:chosen.urls.link,closest:()=>a}
 const wrapper={contains:()=>true,querySelector:()=>({src:chosen.urls.pixel}),dataset:{managedProgram:chosen.key,offer:chosen.spec.offer,partner:chosen.partner,placement:chosen.spec.placement,slot:chosen.slot}}
 const event=managedAffiliateClickDetails(wrapper,a,path,opts)
 assert.equal(event.name,'click_vehicle_inspection_quote')
 assert(!JSON.stringify(event).includes('a8mat'))
 assert.equal(selectManagedAffiliate(path,{...opts,publicationEnabled:false}),null)
 assert.equal(selectManagedAffiliate(path,{...opts,now:Date.parse(record.reviewBy)}),null)
 for(const row of reviewed.rows){assert(paths.has(row.path));assert.equal(selectManagedAffiliate(row.path,opts),selectManagedAffiliate(row.path,{now}))}
 return {site:'carvista.jp',asOf:new Date(now).toISOString(),status:'offline-candidate-ready-not-activated',previousSource:previous,pathHash,publishedPathCount:paths.size,heldCount:held.length,seoLockCount:lock.length,currentAdScope:DAILY_AD_SCOPE,
  oldSlots:64,candidateSlots:65,candidatePath:path,relatedHistoricalReportedPv:reviewed.relatedMeasuredReportedPv,relatedEntries:reviewed.rows.map(r=>({path:r.path,reportedPv:r.reportedPv,directPlacement:false})),
  proposedSlot:{partner:chosen.partner,record,officialCreativeSha256:sha(chosen.creative),placeholderOnly:true,syntheticEvent:event},guard:{defaultActive:false,existingSlotsPreserved:true,expiredBlocked:true,killSwitchBlocked:true,realAdRequests:0,realAdClicks:0},
  freshLiveManifestRequired:true,fullDistinct65SlotQaRequired:true,ownerReleaseScopeApprovalRequired:true,ownerDeploymentApprovalRequired:true,actualPublishedUrlSubmissionRequired:true}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [asOf,out]=process.argv.slice(2)
 assert(asOf&&out&&process.argv.length===4,'usage: prepare-rakuten-inspection-pilot ISO-UTC reviewed-output.json')
 assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(asOf),'explicit UTC review instant required')
 const output=prepareRakutenInspectionPilot({now:Date.parse(asOf)})
 // Never write to the source tree unless the operator explicitly chooses a
 // new file; never replace affiliate.js or any existing file.
 writeFileSync(out,JSON.stringify(output,null,2)+'\n',{flag:'wx'})
}
