import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepareRakutenInspectionPilot} from '../scripts/prepare-rakuten-inspection-pilot.mjs'
import nbox from '../src/data/comparisons/n-box-jf1-zenki-kouki.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'
import {reviewedPurchaseRoutePairs,reviewedPurchaseRouteClickDetails} from '../src/reviewed-purchase-route-events.js'
import {reviewedRouteSourceFilter} from '../src/reviewed-purchase-route-kpi.js'
import {managedCampaigns} from '../src/affiliate.js'
const doc=name=>JSON.parse(readFileSync(new URL('../docs/operations/'+name,import.meta.url),'utf8'))
const evidence=doc('rakuten-pilot-pinned-public-paths-20261221.json'),now=Date.parse('2026-12-21T01:00:00Z')
test('exact reconstructed actual 1018 path digest supports one offline 65-slot candidate, default remains 64',()=>{
 const r=prepareRakutenInspectionPilot({now,evidence})
 assert.equal(r.pathHash,evidence.pathHash);assert.equal(r.publishedPathCount,1018);assert.equal(r.heldCount,25);assert.equal(r.seoLockCount,27)
 assert.equal(r.oldSlots,64);assert.equal(r.candidateSlots,65);assert.equal(r.candidatePath,'/car-loan-three-five-ten-year-ownership.html')
 assert.equal(r.relatedHistoricalReportedPv,157);assert.equal(r.relatedEntries.length,6)
 assert(r.relatedEntries.every(x=>!x.directPlacement))
 assert.equal(r.proposedSlot.syntheticEvent.name,'click_vehicle_inspection_quote')
 assert.equal(r.proposedSlot.record.scope.paths.length,1)
 assert.equal(r.guard.defaultActive,false);assert(r.guard.existingSlotsPreserved&&r.guard.expiredBlocked&&r.guard.killSwitchBlocked)
 assert.equal(managedCampaigns.inspectionQuote,undefined)
 assert(r.freshLiveManifestRequired&&r.fullDistinct65SlotQaRequired&&r.ownerReleaseScopeApprovalRequired&&r.ownerDeploymentApprovalRequired&&r.actualPublishedUrlSubmissionRequired)
})
test('wrong/missing paths, source identity, expired review or implicit clock cannot prepare candidate',()=>{
 for(const e of [{...evidence,sourceSha:'0'.repeat(40)},{...evidence,paths:evidence.paths.slice(1)},{...evidence,paths:evidence.paths.map(p=>p==='/car-loan-three-five-ten-year-ownership.html'?'/unverified-guide.html':p)},{...evidence,paths:evidence.paths.map((p,i)=>i===2?evidence.paths[3]:p)}])assert.throws(()=>prepareRakutenInspectionPilot({now,evidence:e}))
 assert.throws(()=>prepareRakutenInspectionPilot({evidence}),/explicit review time/)
 assert.throws(()=>prepareRakutenInspectionPilot({now:Date.parse('2026-12-31T00:00:00Z'),evidence}))
})
test('high-traffic N-BOX adds only a purchase-context ownership link; old 40/43/44 cohorts preserved',()=>{
 const source='/n-box-jf1-zenki-kouki.html',destination='/car-loan-three-five-ten-year-ownership.html'
 assert.equal(nbox.purchaseLinks.length,3)
 assert.equal(nbox.purchaseLinks.filter(x=>x.href===destination).length,1)
 const html=purchaseDecisionLinks(nbox)
 assert.match(html,/納車整備は二重計上せず/)
 assert.doesNotMatch(html,/https?:|<img|<script|a8mat|data-managed-program/)
 const [fixed,existing,prius,extension]=['fixed-40','tanto-kicks-43','prius-ownership-44','inspection-entry-45'].map(reviewedPurchaseRoutePairs)
 assert.deepEqual([fixed.length,existing.length,prius.length,extension.length],[40,43,44,45])
 for(const old of [fixed,existing,prius])assert(!old.some(x=>x.source===source&&x.destination===destination))
 assert.deepEqual(extension.filter(x=>!prius.some(y=>x.source===y.source&&x.destination===y.destination)),[{source,destination}])
 const filters=reviewedRouteSourceFilter('inspection-entry-45').andGroup.expressions
 assert.equal(filters[1].filter.inListFilter.values.length,26)
 assert.deepEqual(filters[0].filter.inListFilter.values,['carvista.jp'])
 const anchor=(href,commerce=false)=>({getAttribute:n=>n==='href'?href:null,hasAttribute:n=>commerce&&n==='data-commerce-step'})
 const event=reviewedPurchaseRouteClickDetails(anchor(destination+'?omit=private#month'),source,'https://carvista.jp')
 assert.equal(event.name,'open_reviewed_purchase_route');assert.equal(event.parameters.destination,destination)
 assert(!JSON.stringify(event).includes('private'))
 assert.equal(reviewedPurchaseRouteClickDetails(anchor(destination,true),source,'https://carvista.jp'),null)
 assert.equal(reviewedPurchaseRouteClickDetails(anchor('https://px.a8.net/svt/ejp'),source,'https://carvista.jp'),null)
})
