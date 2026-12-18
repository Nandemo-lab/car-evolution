import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

// This is a source-configuration and sitemap check only, not inspection of
// live page creatives, current ASP terms, or advertising traffic.
export function pathsFromSitemap(xml) {
  const paths = new Set()
  for (const match of String(xml).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const u = new URL(match[1])
    if (u.origin !== 'https://carvista.jp' || u.search || u.hash || u.username || u.password || paths.has(u.pathname)) {
      throw new Error('Unexpected or duplicate sitemap loc')
    }
    paths.add(u.pathname)
  }
  if (!paths.size) throw new Error('No canonical sitemap paths')
  return [...paths].sort()
}
const pathHash = paths => createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')
const same = (a,b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
export function reviewInventory(xml, pin, source, managed, now = Date.now()) {
  if (!/^[a-f0-9]{40}$/.test(pin.sourceSha) || !/^[a-f0-9]{64}$/.test(pin.publishedPathsSha256) ||
      !Number.isSafeInteger(pin.urlCount) || !Array.isArray(pin.approvedValuationPaths) || !Array.isArray(pin.approvedPurchasePaths)) {
    throw new Error('Invalid owner-confirmed source pin')
  }
  // A third campaign becomes recognized only after a protected release explicitly pins its reviewed URLs.
  const insurancePinned=Object.hasOwn(pin,'approvedInsurancePaths')
  if(insurancePinned && (!pin.managedAffiliate || !Array.isArray(pin.approvedInsurancePaths) ||
      new Set(pin.approvedInsurancePaths).size!==pin.approvedInsurancePaths.length)) throw new Error('Invalid owner-confirmed insurance placement pin')
  const paths = pathsFromSitemap(xml)
  const inventoryMatchesPin = paths.length===pin.urlCount && pathHash(paths)===pin.publishedPathsSha256
  if (!inventoryMatchesPin) return { sourceSha:pin.sourceSha, releaseEvidence:pin.releaseEvidence, urlCount:paths.length,
    inventoryMatchesPin:false, status:'review-pin-update-required', currentContractVerified:false, outboundAdvertisingRequests:0 }
  const observed={ valuation:[], usedCarSearch:[] }
  const effective={ valuation:[], usedCarSearch:[] }
  if(insurancePinned){observed.insuranceQuote=[];effective.insuranceQuote=[]}
  const errors=[]
  const managedEnabled=pin.managedAffiliate===true
  const asOf=managedEnabled?Date.parse(pin.confirmedAt):now
  if(managedEnabled && (!Number.isFinite(asOf) || !Number.isFinite(now) || now<asOf ||
      !managed || typeof managed.selectManagedAffiliate!=='function' || typeof managed.managedAffiliateHtml!=='function' ||
      typeof managed.inspectManagedCampaign!=='function' || !managed.managedCampaigns)) throw new Error('Missing reviewed managed affiliate source or timestamp')
  for(const path of paths){
    const html=source.vehicleDecisionHtml(undefined,{pagePath:path})
    const referrals=[...html.matchAll(/data-referral="([^"]+)"/g)].map(m=>m[1])
    const legacyCount=referrals.length
    if(managedEnabled){
      const offer=managed.selectManagedAffiliate(path,{now:asOf})
      const renderer=managed.managedAffiliateHtml(path,{now:asOf})
      if(Boolean(offer)!==Boolean(renderer) || (offer && (!renderer.html.includes('PR・広告') || !renderer.html.includes(`data-managed-program="${offer.key}"`)))) errors.push('Managed renderer or PR disclosure mismatch: '+path)
      if(offer) referrals.push(offer.key)
      const current=managed.selectManagedAffiliate(path,{now})
      if(current){
        if(!Object.hasOwn(effective,current.key)) errors.push('Unknown current managed referral: '+path)
        else effective[current.key].push(path)
      }
    }
    if(referrals.length>1) errors.push('Duplicate placement: '+path)
    if(legacyCount && !html.includes('PR・広告')) errors.push('Missing PR disclosure: '+path)
    for(const referral of referrals){
      if(!Object.hasOwn(observed,referral)) errors.push('Unknown referral: '+path)
      else observed[referral].push(path)
    }
    for(const referral of referrals.slice(0,legacyCount)) if(Object.hasOwn(effective,referral)) effective[referral].push(path)
  }
  if(!same(observed.valuation,pin.approvedValuationPaths)) errors.push('Valuation placement inventory differs from owner-confirmed policy')
  if(!same(observed.usedCarSearch,pin.approvedPurchasePaths)) errors.push('Purchase placement inventory differs from owner-confirmed policy')
  if(insurancePinned && !same(observed.insuranceQuote,pin.approvedInsurancePaths)) errors.push('Insurance placement inventory differs from owner-confirmed policy')
  const programs = Object.fromEntries(Object.entries(source.affiliateDestinations).map(([key,p])=>{
    const structureValid=source.isAuthenticA8Creative(p.creativeHtml)
    const configuredEnabled=source.affiliatePublication.enabled===true && p.enabled===true && p.status==='approved'
    if(configuredEnabled && !structureValid) errors.push('Configured advertisement structure invalid: '+key)
    return [key,{configuredEnabled,structureValid,currentContractVerified:false}]
  }))
  const campaignReview={}
  if(managedEnabled) for(const [key,record] of Object.entries(managed.managedCampaigns)){
    const inspected=managed.inspectManagedCampaign(key,record,now)
    // Never serialize the creative, tracking URLs or account-linked identifiers.
    const reviewAt=Date.parse(record.reviewBy)
    const expires=record.expiresAt===null?Infinity:Date.parse(record.expiresAt)
    const cutoff=Math.min(reviewAt,expires)
    // The scheduled scan is biweekly, so flag every deadline before its next cycle.
    campaignReview[key]={state:inspected.state,active:inspected.active,reviewBy:record.reviewBy,reviewDueSoon:Number.isFinite(cutoff) && cutoff-now<=14*86400000}
  }
  const needsReview=Object.values(campaignReview).some(p=>!p.active||p.reviewDueSoon)
  return {sourceSha:pin.sourceSha,releaseEvidence:pin.releaseEvidence,urlCount:paths.length,inventoryMatchesPin:true,
    status:errors.length?'configuration-review-required':needsReview?'campaign-review-required':'pinned-configuration-match',observed,effective,programs,campaignReview,errors,
    currentContractVerified:false,outboundAdvertisingRequests:0,
    note:'Pinned last OWNER-confirmed source configuration, not a live rendered check or current affiliate contract.'}
}
// Explicit reviewed module allowlist; do not scan or execute arbitrary paths
// named by a remote record, or fetch a moving main branch.
export function affiliateSourceFiles(pin){
  if(pin?.managedVisibility===true && pin.managedAffiliate!==true)throw new Error('Visibility source requires managed affiliate')
  const files=['affiliate.js']
  if(pin?.managedAffiliate===true)files.push('managed-affiliate.js')
  if(pin?.managedVisibility===true)files.push('affiliate-link-visibility.js')
  return files
}
async function main(){
  const [sitemap,pin,source,managedSource]=process.argv.slice(2)
  if(!sitemap||!pin||!source) throw new Error('Usage: inventory <sitemap.xml> <production-pin.json> <pinned-affiliate.mjs>')
  const record=JSON.parse(await readFile(pin,'utf8'))
  const config=await import(pathToFileURL(resolve(source)).href)
  const managed=managedSource?await import(pathToFileURL(resolve(managedSource)).href):undefined
  const result=reviewInventory(await readFile(sitemap,'utf8'),record,config,managed)
  console.log(JSON.stringify(result,null,2))
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) await main()

