// Offline only; source HTML mirror, no network or ad execution.
// Usage: node scripts/ux-offline-candidate.mjs <saved-public-html> <candidate-dir> <locked-preview-dir>
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { applyUxRenewal, lockedPaths } from './ux-renewal.mjs'
const [raw,out,locked] = process.argv.slice(2)
if(!raw||!out||!locked)throw Error('Three directories required')
const compare=readFileSync(new URL('../choose-two-vehicles.html',import.meta.url),'utf8').match(/<main\b[^>]*>[\s\S]*?<\/main>/i)[0]
let count=0,changed=0,lockedCount=0,unchanged=0
function walk(dir,prefix=''){
 for(const item of readdirSync(dir,{withFileTypes:true})){
   const rel=prefix+item.name
   if(item.isDirectory()){walk(join(dir,item.name),rel+'/');continue}
   if(!rel.endsWith('.html'))continue
   const path=rel==='index.html'?'/':'/'+rel
   const source=readFileSync(join(dir,item.name),'utf8')
   let candidate=source
   if(path==='/choose-two-vehicles.html') candidate=source.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,compare)
   candidate=applyUxRenewal(candidate,path)
   const dest=resolve(out,rel);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,candidate)
   if(lockedPaths.has(path)){
      if(candidate!==source)throw Error('Locked page changed: '+path)
      const preview=resolve(locked,rel);mkdirSync(dirname(preview),{recursive:true});writeFileSync(preview,applyUxRenewal(source,path,{includeLocked:true}));lockedCount++
   }
   count++; if(candidate!==source)changed++;else unchanged++
 }
}
walk(resolve(raw))
console.log(JSON.stringify({count,changed,unchanged,lockedCount,method:'offline rendered HTML mirror; does not execute dynamic JS or prove build/visual effects'}))
