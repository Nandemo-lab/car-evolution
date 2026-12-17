import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

// Compare only a manually acquired, complete A8 export of CarVista's URLs
// against a previously verified production pin. No advertising/network I/O.
const canonicalPath=path=>typeof path==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(path)
function paths(array,kind){
 if(!Array.isArray(array))throw Error('Missing '+kind)
 const result=new Set()
 for(const value of array){
  if(!canonicalPath(value)||result.has(value))throw Error('Invalid or duplicate '+kind)
  result.add(value)
 }
 return result
}
export function compareA8SubmissionInventory(pin,observed){
 if(!/^[0-9a-f]{40}$/.test(pin.sourceSha??'')||!/^https:\/\/github\.com\/Nandemo-lab\/car-evolution\/actions\/runs\/\d+$/.test(pin.releaseEvidence??'')||pin.managedAffiliate!==true)throw Error('Reviewed live pin required')
 if(!observed || observed.site!=='carvista.jp'||observed.sourceSha!==pin.sourceSha||observed.complete!==true) return {sourceSha:pin.sourceSha,status:'export-incomplete-or-pin-mismatch',programs:null,outboundAdvertisingRequests:0}
 const expected={gulliver:paths(pin.approvedPurchasePaths,'approved Gulliver paths'),carnext:paths(pin.approvedValuationPaths,'approved Carnext paths')}
 const result={}
 for(const key of Object.keys(expected)){
  const urls=observed.programs?.[key]
  if(!Array.isArray(urls)){result[key]={status:'not-collected',missing:null,extra:null};continue}
  const canonical=urls.map(value=>{
   if(typeof value!=='string'||!value.startsWith('https://carvista.jp/'))throw Error('Invalid exported canonical URL')
   const path=value.slice('https://carvista.jp'.length)
   if(!canonicalPath(path))throw Error('Invalid exported path')
   return path
  })
  const actual=paths(canonical,'exported A8 paths')
  const missing=[...expected[key]].filter(x=>!actual.has(x)).sort().map(x=>'https://carvista.jp'+x)
  const extra=[...actual].filter(x=>!expected[key].has(x)).sort().map(x=>'https://carvista.jp'+x)
  result[key]={expectedCount:expected[key].size,submittedCount:actual.size,missing,extra,status:missing.length||extra.length?'review-required':'match'}
 }
 return {sourceSha:pin.sourceSha,status:Object.values(result).every(x=>x.status==='match')?'match':'review-required',programs:result,outboundAdvertisingRequests:0,note:'Manual export vs last verified live pin only. Confirm current contract and live rendered placement before submission; unexpected URLs are not automatically removed.'}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [pin,exportPath]=process.argv.slice(2)
 if(!pin||!exportPath)throw Error('Usage: node scripts/a8-submission-inventory.mjs verified-production-pin.json complete-export.json')
 const data=async p=>JSON.parse(await readFile(p,'utf8'))
 console.log(JSON.stringify(compareA8SubmissionInventory(await data(pin),await data(exportPath)),null,2))
}
