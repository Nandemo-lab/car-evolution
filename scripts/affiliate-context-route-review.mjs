// Offline review only. Does not render creative, request ads, change approvals,
// modify publication configuration or infer conversions. Inputs are exact saved GSC and publication evidence.
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const keys={purchase:'approvedPurchasePaths',valuation:'approvedValuationPaths',insurance:'approvedInsurancePaths'}
const states=new Set(['present-in-source','candidate-added-not-published','review-only'])
const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const canonical=x=>typeof x==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(x)
const count=x=>Number.isSafeInteger(x)&&x>=0
function pinnedPaths(xml,pin){
 const values=[]
 for(const [,loc] of String(xml).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)){
   const url=new URL(loc)
   if(url.origin!=='https://carvista.jp'||url.search||url.hash||url.username||url.password||values.includes(url.pathname))throw Error('Invalid or duplicate canonical URL')
   values.push(url.pathname)
 }
 const hash=createHash('sha256').update(values.sort().join('\n')+'\n').digest('hex')
 if(!/^[a-f0-9]{40}$/.test(pin?.sourceSha)||!count(pin.urlCount)||!values.length||values.length!==pin.urlCount||hash!==pin.publishedPathsSha256)throw Error('Publication inventory does not match pin')
 return new Set(values)
}
export function affiliateContextRouteReview(xml,pin,evidence){
 const paths=pinnedPaths(xml,pin),approved={}
 for(const [program,key] of Object.entries(keys)){
   const a=pin[key]
   if(!Array.isArray(a)||new Set(a).size!==a.length||a.some(p=>!canonical(p)||!paths.has(p)))throw Error('Invalid pinned placement inventory')
   approved[program]=new Set(a)
 }
 const {period,rows,reviewedRoutes}=evidence??{}
 if(evidence?.site!=='carvista.jp'||typeof evidence.source!=='string'||!evidence.source.trim()||!validDate(period?.start)||!validDate(period?.end)||period.start>period.end||!Array.isArray(rows)||!Array.isArray(reviewedRoutes))throw Error('Invalid measured source')
 const measured=new Map()
 for(const row of rows){
   if(!Array.isArray(row)||row.length!==5)throw Error('Invalid page row')
   const [path,clicks,impressions,ctrPercent,position]=row
   if(!canonical(path)||!paths.has(path)||measured.has(path)||!count(clicks)||!count(impressions)||clicks>impressions||!Number.isFinite(ctrPercent)||ctrPercent<0||ctrPercent>100||!Number.isFinite(position)||position<1||
     (impressions>0&&Math.abs(ctrPercent-clicks/impressions*100)>0.11)||(impressions===0&&ctrPercent!==0))throw Error('Invalid or duplicate measured page')
   measured.set(path,{path,clicks,impressions,ctrPercent,position})
 }
 const seen=new Set()
 const reviewed=reviewedRoutes.map(r=>{
   if(!r||!canonical(r.from)||!canonical(r.to)||!paths.has(r.from)||r.from===r.to||!Object.hasOwn(approved,r.program)||!approved[r.program].has(r.to)||!states.has(r.linkState)||typeof r.reason!=='string'||!r.reason.trim())throw Error('Route must target an existing pinned placement')
   const id=r.from+'|'+r.to
   if(seen.has(id))throw Error('Duplicate route')
   seen.add(id)
   const metric=measured.get(r.from)??null
   return {from:r.from,to:r.to,program:r.program,linkState:r.linkState,reason:r.reason,organicSearch:metric,
     nextAction:!metric?'hold-unmeasured':r.linkState==='review-only'?'editorial-review':r.linkState==='candidate-added-not-published'?'verify-after-protected-release':'measure-existing-route'}
 }).sort((a,b)=>(b.organicSearch?.clicks??-1)-(a.organicSearch?.clicks??-1)||(b.organicSearch?.impressions??-1)-(a.organicSearch?.impressions??-1)||a.from.localeCompare(b.from))
 const covered=new Set(reviewed.map(r=>r.from))
 const unreviewed=[...measured.values()].filter(r=>!covered.has(r.path)).sort((a,b)=>b.impressions-a.impressions||b.clicks-a.clicks||a.path.localeCompare(b.path))
 const counts=Object.fromEntries(Object.entries(approved).map(([k,v])=>[k,v.size]))
 return {status:'offline-editorial-review-only',site:evidence.site,period,source:evidence.source,sourceSha:pin.sourceSha,urlCount:paths.size,counts,measuredPages:measured.size,
   reviewed,unreviewed,notMeasured:null,currentContractVerified:false,conversionEstimate:null,outboundAdvertisingRequests:0,publicationAuthorized:false}
}
async function main(){
 const args=process.argv.slice(2)
 if(args.length!==3)throw Error('Usage: affiliate-context-route-review <saved-sitemap.xml> <confirmed-pin.json> <saved-search-evidence.json>')
 const [xml,pin,evidence]=await Promise.all(args.map(x=>readFile(x,'utf8')))
 console.log(JSON.stringify(affiliateContextRouteReview(xml,JSON.parse(pin),JSON.parse(evidence)),null,2))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch{console.error('Review held: missing or inconsistent saved evidence. No ads or production changes.');process.exitCode=1}
}
