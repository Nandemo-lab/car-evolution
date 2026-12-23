// Isolate catalogue fix by composing exact V17 baseline with new homepage
// and immutable, content-hashed new bundles. Never replace a prior asset or
// any other HTML file (including all 43 detail pages).
import {readFileSync,readdirSync,statSync,writeFileSync,mkdirSync,cpSync,copyFileSync} from 'node:fs'
import {join,relative,dirname} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const [base,next,out,composed]=process.argv.slice(2)
const index='index.html'
const inventory=(root,dir=root)=>readdirSync(dir).sort().flatMap(n=>{
 const p=join(dir,n);return statSync(p).isDirectory()?inventory(root,p):[relative(root,p).replaceAll('\\','/')]
})
const A=inventory(base),B=inventory(next),seen=new Set(B),oldSet=new Set(A)
const get=(root,p)=>readFileSync(join(root,p))
const removed=A.filter(p=>!seen.has(p)),added=B.filter(p=>!oldSet.has(p))
const changed=A.filter(p=>seen.has(p)&&!get(base,p).equals(get(next,p)))
const isVehicle=p=>/^cars\/[a-z0-9-]+\.html$/.test(p)
const hashed=p=>/^assets\/.+[-.][A-Za-z0-9_-]{8}\.(?:js|css)$/.test(p)
const normalize=s=>s.replace(/^[ \t]*<link rel="modulepreload" crossorigin href="\/assets\/[\w.-]+\.js">\r?\n/gm,'').replace(/\/assets\/([\w.-]+)-[A-Za-z0-9_-]{8}\.(js|css)/g,'/assets/$1-HASH.$2')
assert.ok(changed.includes(index)&&changed.every(p=>p===index||isVehicle(p)), 'unrelated payload changed: '+changed.join(','))
for(const p of changed.filter(isVehicle)){
 // The Vite chunk graph may rehash a vehicle module when a shared module is
 // bundled differently; no copy, SEO, style or image markup may change.
 assert.equal(normalize(get(base,p).toString()),normalize(get(next,p).toString()),'non-bundle vehicle HTML drift '+p)
}
const original=get(base,index).toString(),candidate=get(next,index).toString()
function strip(s) {
 const start=s.indexOf('<div class="maker-groups" id="maker-groups">')
 assert.ok(start>=0)
 const rest=s.slice(start);let depth=0,end=-1
 for(const m of rest.matchAll(/<\/?div\b[^>]*>/gi)){
  depth+=m[0].startsWith('</')?-1:1
  if(depth===0){end=start+m.index+m[0].length;break}
 }
 assert.ok(end>start,'catalogue container boundary unavailable')
 return normalize(s.slice(0,start)+'CATALOGUE'+s.slice(end))
}
assert.equal(strip(candidate),strip(original),'unrelated homepage bytes drifted')
assert.ok(removed.every(hashed),'removed non-bundle assets: '+removed.join(','))
assert.ok(added.every(hashed),'unexpected new asset: '+added.join(','))
assert.ok(composed,'composed directory required')
cpSync(base,composed,{recursive:true,errorOnExist:true,force:false})
copyFileSync(join(next,index),join(composed,index))
for(const p of added){mkdirSync(dirname(join(composed,p)),{recursive:true});copyFileSync(join(next,p),join(composed,p))}
const C=inventory(composed)
assert.deepEqual(C.slice().sort(),[...new Set([...A,...added])].sort())
for(const p of A)if(p!==index)assert.ok(get(base,p).equals(get(composed,p)),'non-home byte changed: '+p)
assert.ok(get(next,index).equals(get(composed,index)))
const sum=(r,fs)=>fs.reduce((n,p)=>n+statSync(join(r,p)).size,0)
const report={pass:true,changed:['index.html'],rehashedVehicleHtmlDiscarded:changed.filter(isVehicle),allPreviousNonHomeFilesByteExact:true,retainedOldBundlePaths:removed,added,originalFiles:A.length,candidateFiles:C.length,originalHTML:A.filter(x=>x.endsWith('.html')).length,candidateHTML:C.filter(x=>x.endsWith('.html')).length,homeHTMLBytes:[Buffer.byteLength(original),Buffer.byteLength(candidate)],homeHTMLGzipBytes:[gzipSync(original).length,gzipSync(candidate).length],retainedBundleBytes:sum(base,removed),addedBundleBytes:sum(next,added),originalAssetsUnchanged:true,publicationPerformed:false,releaseAllowed:false}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(report)
