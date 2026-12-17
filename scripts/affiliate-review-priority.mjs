// Offline review queue, not an activation mechanism. Inputs are aggregate
// source exports and an explicitly reviewed candidate inventory, never ad URLs.
// Unknown or incomplete traffic is not zero. No network, deployment or click.
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const validPath=value=>typeof value==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(value)
const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T00:00:00Z'))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value
const count=value=>Number.isSafeInteger(value)&&value>=0
const id=value=>typeof value==='string'&&/^[a-z0-9_-]{1,60}$/.test(value)
const keys=(row,allowed)=>{if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!allowed.includes(k)))throw Error('Unexpected fields')}
const index=(rows,allowed,validate)=>{
  if(!Array.isArray(rows))throw Error('Expected array')
  const map=new Map()
  for(const row of rows){
    keys(row,allowed);if(!validPath(row.path)||map.has(row.path))throw Error('Invalid or duplicate path')
    validate(row);map.set(row.path,row)
  }
  return map
}
export function rankAffiliateReview(input) {
  keys(input,['site','sourceSha','window','publicPaths','candidates','gsc','ga4'])
  if(input.site!=='carvista.jp'||typeof input.sourceSha!=='string'||!/^[a-f0-9]{40}$/.test(input.sourceSha))throw Error('Invalid site/source')
  const w=input.window
  keys(w,['start','end','asOfDate','timezone','gscSettledThrough','ga4SettledThrough','gscObservedThrough'])
  if(!day(w.start)||!day(w.end)||!day(w.asOfDate)||w.start>w.end||w.asOfDate<=w.end||!['Asia/Tokyo','provider-date-labels'].includes(w.timezone))throw Error('Invalid full-day window')
  for(const k of ['gscSettledThrough','ga4SettledThrough']) if(w[k]!=null&&(!day(w[k])||w[k]>=w.asOfDate))throw Error('Invalid settlement date')
  if(w.gscObservedThrough!=null&&(!day(w.gscObservedThrough)||w.gscObservedThrough>=w.asOfDate))throw Error('Invalid GSC observation date')
  if(w.timezone==='provider-date-labels' && ((input.ga4??[]).length||w.ga4SettledThrough!=null))throw Error('Do not mix provider-labelled GSC dates with GA4 dates')
  if(!Array.isArray(input.publicPaths)||!input.publicPaths.length||input.publicPaths.some(p=>p!=='/'&&!validPath(p))||new Set(input.publicPaths).size!==input.publicPaths.length)throw Error('Invalid public inventory')
  const publicPaths=new Set(input.publicPaths)
  const candidates=index(input.candidates,['path','category','program','affinity','status'],row=>{
    if(!id(row.category)||!id(row.program)||!['direct','related','unknown'].includes(row.affinity)||!['active','approved-review-required','pending-partnership','unverified'].includes(row.status))throw Error('Invalid candidate state')
  })
  const gs=index(input.gsc??[],['path','clicks','impressions','averagePosition'],row=>{
    if(!count(row.clicks)||!count(row.impressions)||row.clicks>row.impressions||row.averagePosition!=null&&(!Number.isFinite(row.averagePosition)||row.averagePosition<1))throw Error('Invalid GSC aggregate')
  })
  const ga=index(input.ga4??[],['path','pageViews'],row=>{if(!count(row.pageViews))throw Error('Invalid GA4 aggregate')})
  const gscReady=w.gscSettledThrough!=null&&w.gscSettledThrough>=w.end
  const gscObserved=gscReady||w.gscObservedThrough!=null&&w.gscObservedThrough>=w.end
  const ga4Ready=w.ga4SettledThrough!=null&&w.ga4SettledThrough>=w.end
  const rows=[]
  let withheld=0
  for(const row of candidates.values()){
    if(!publicPaths.has(row.path)){withheld++;continue}
    const g=gscObserved?gs.get(row.path):null,a=ga4Ready?ga.get(row.path):null
    rows.push({...row,clicks:g?.clicks??null,impressions:g?.impressions??null,averagePosition:g?.averagePosition??null,pageViews:a?.pageViews??null,
      action:row.status==='active'?'optimize-existing':row.status==='approved-review-required'?'editorial-placement-review':'hold-no-ad',
      trafficEvidence:g&&a?'both':g?(gscReady?'gsc-only':'gsc-observed-only'):a?'ga4-only':'not-collected'})
  }
  // Ranking is lexicographic (no invented conversions or RPM). High intent
  // is primary; measured clicks/PV/impressions prioritize among like intents.
  const affinity={direct:0,related:1,unknown:2}
  const compare=(a,b)=>affinity[a.affinity]-affinity[b.affinity]||
    (b.clicks??-1)-(a.clicks??-1)||(b.pageViews??-1)-(a.pageViews??-1)||
    (b.impressions??-1)-(a.impressions??-1)||a.path.localeCompare(b.path)
  const queues=Object.fromEntries(['optimize-existing','editorial-placement-review','hold-no-ad'].map(action=>[action,rows.filter(row=>row.action===action).sort(compare)]))
  return {site:input.site,sourceSha:input.sourceSha,window:w,publicPages:publicPaths.size,withheldExcluded:withheld,
    queues,publicationPerformed:false,externalRequests:0,note:'Review only. Provider-labelled GSC observations can prioritize only, not measure release effects. Missing rows remain unknown; GA4 is not combined with an unverified timezone. No conversion, revenue estimate, placement authorization or live CTR is inferred.'}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(!process.argv[2])throw Error('Usage: node scripts/affiliate-review-priority.mjs aggregate-review.json')
  console.log(JSON.stringify(rankAffiliateReview(JSON.parse(await readFile(process.argv[2],'utf8'))),null,2))
}
