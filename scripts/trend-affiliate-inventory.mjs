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
export function reviewInventory(xml, pin, source) {
  if (!/^[a-f0-9]{40}$/.test(pin.sourceSha) || !/^[a-f0-9]{64}$/.test(pin.publishedPathsSha256) ||
      !Number.isSafeInteger(pin.urlCount) || !Array.isArray(pin.approvedValuationPaths) || !Array.isArray(pin.approvedPurchasePaths)) {
    throw new Error('Invalid owner-confirmed source pin')
  }
  const paths = pathsFromSitemap(xml)
  const inventoryMatchesPin = paths.length===pin.urlCount && pathHash(paths)===pin.publishedPathsSha256
  if (!inventoryMatchesPin) return { sourceSha:pin.sourceSha, releaseEvidence:pin.releaseEvidence, urlCount:paths.length,
    inventoryMatchesPin:false, status:'review-pin-update-required', currentContractVerified:false, outboundAdvertisingRequests:0 }
  const observed={ valuation:[], usedCarSearch:[] }
  const errors=[]
  for(const path of paths){
    const html=source.vehicleDecisionHtml(undefined,{pagePath:path})
    const referrals=[...html.matchAll(/data-referral="([^"]+)"/g)].map(m=>m[1])
    if(referrals.length>1) errors.push('Duplicate placement: '+path)
    if(referrals.length && !html.includes('PR・広告')) errors.push('Missing PR disclosure: '+path)
    for(const referral of referrals){
      if(!Object.hasOwn(observed,referral)) errors.push('Unknown referral: '+path)
      else observed[referral].push(path)
    }
  }
  if(!same(observed.valuation,pin.approvedValuationPaths)) errors.push('Valuation placement inventory differs from owner-confirmed policy')
  if(!same(observed.usedCarSearch,pin.approvedPurchasePaths)) errors.push('Purchase placement inventory differs from owner-confirmed policy')
  const programs = Object.fromEntries(Object.entries(source.affiliateDestinations).map(([key,p])=>{
    const structureValid=source.isAuthenticA8Creative(p.creativeHtml)
    const configuredEnabled=source.affiliatePublication.enabled===true && p.enabled===true && p.status==='approved'
    if(configuredEnabled && !structureValid) errors.push('Configured advertisement structure invalid: '+key)
    return [key,{configuredEnabled,structureValid,currentContractVerified:false}]
  }))
  // Future managed campaigns are independent from the six legacy slots.
  // No current ASP contract is inferred from checked-in source. The full
  // managed module and exact published page scope must be audited before
  // treating an active managed configuration as matched to the pin.
  const managed = Object.fromEntries(Object.entries(source.managedCampaigns ?? {}).map(([key,p])=>{
    const review=Date.parse(p.reviewBy ?? '')
    const expiry=p.expiresAt===null?Infinity:Date.parse(p.expiresAt ?? '')
    const now=Date.now()
    const state=p.state==='verified-active'
      ? (!Number.isFinite(review)||!(Number.isFinite(expiry)||expiry===Infinity) ? 'invalid-review-window'
        : now>=Math.min(review,expiry) ? 'expired' : 'active-managed-scope-review-required')
      : ['authorization-required','ended','suspended'].includes(p.state)?p.state:'unknown'
    if(['invalid-review-window','expired','active-managed-scope-review-required','unknown'].includes(state)) errors.push('Managed program requires scope or deadline review: '+key+' ('+state+')')
    return [key,{state,currentContractVerified:false}]
  }))
  return {sourceSha:pin.sourceSha,releaseEvidence:pin.releaseEvidence,urlCount:paths.length,inventoryMatchesPin:true,
    status:errors.length?'configuration-review-required':'pinned-configuration-match',observed,programs,managed,errors,
    currentContractVerified:false,outboundAdvertisingRequests:0,
    note:'Pinned last OWNER-confirmed source configuration, not a live rendered check or current affiliate contract.'}
}
async function main(){
  const [sitemap,pin,source]=process.argv.slice(2)
  if(!sitemap||!pin||!source) throw new Error('Usage: inventory <sitemap.xml> <production-pin.json> <pinned-affiliate.mjs>')
  const record=JSON.parse(await readFile(pin,'utf8'))
  const config=await import(pathToFileURL(resolve(source)).href)
  const result=reviewInventory(await readFile(sitemap,'utf8'),record,config)
  console.log(JSON.stringify(result,null,2))
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) await main()
