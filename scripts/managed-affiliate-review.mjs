import { readFile } from 'node:fs/promises'
import { managedCampaigns, inspectManagedCampaign, selectManagedAffiliate } from '../src/managed-affiliate.js'
import { purchasePages, pendingValuationPages } from '../src/affiliate.js'
const input=process.argv[2]??'dist/sitemap.xml'
const xml=await readFile(input,'utf8')
const paths=new Set()
for(const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)){
  const u=new URL(match[1])
  if(u.origin!=='https://carvista.jp'||u.search||u.hash||paths.has(u.pathname))throw Error('Unexpected sitemap location')
  paths.add(u.pathname)
}
if(!paths.size)throw Error('No sitemap paths')
const now=Date.now()
const result={urlCount:paths.size,purchaseCandidates:[...purchasePages].filter(p=>paths.has(p)).length,
  valuationCandidates:pendingValuationPages.filter(p=>paths.has(p)).length,programs:{},potentialManagedGuidePlacements:0,
  outboundAdvertisingRequests:0,publicationPerformed:false}
for(const [key,record] of Object.entries(managedCampaigns)){
  const state=inspectManagedCampaign(key,record,now)
  result.programs[key]={state:state.state,active:state.active,reviewBy:record.reviewBy,expiresAt:record.expiresAt,
    currentContractVerified:state.active}
}
for(const path of paths)if(selectManagedAffiliate(path,{pageKind:'guide',now}))result.potentialManagedGuidePlacements++
console.log(JSON.stringify(result,null,2))
if(Object.values(result.programs).some(p=>p.state.startsWith('invalid-')))process.exitCode=1
