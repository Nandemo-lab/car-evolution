// Isolate catalogue fix by composing exact V17 baseline with new homepage
// and immutable, content-hashed new bundles. Never replace a prior asset or
// any other HTML file (including all 43 detail pages).
import {readFileSync,readdirSync,statSync,writeFileSync,mkdirSync,cpSync,copyFileSync} from 'node:fs'
import {join,relative,dirname} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const [base,next,out,composed]=process.argv.slice(2)
const index='index.html'
const refProfile=JSON.parse(readFileSync(join(base,'../docs/operations/vehicle-hero-framing-20261223.json'))).vehicles
const newProfile=JSON.parse(readFileSync(join(next,'../docs/operations/vehicle-hero-framing-20261223.json'))).vehicles
const changedArt=Object.keys(refProfile).filter(slug=>refProfile[slug].sha256!==newProfile[slug]?.sha256).sort()
assert.deepEqual(changedArt,['n-box','spacia'],'only the two rejected images may be replaced')
const revisedDetails=changedArt.map(slug=>'cars/'+slug+'.html')
const revisedAssets=changedArt.map(slug=>newProfile[slug].image.slice(1)).sort()
for(const slug of changedArt){
 const a=refProfile[slug],b=newProfile[slug]
 assert.equal(a.originalImage,b.originalImage)
 assert.equal(a.originalSha256,b.originalSha256)
 assert.notEqual(a.image,b.image)
 assert.equal(b.previousStudioSha256,a.sha256)
}
const heroRe=/<header\b[^>]*\bdata-cv-hero-frame[^>]*>[\s\S]*?<\/header>/i
const preloadRe=/<link\b[^>]*\brel="preload"[^>]*\bas="image"[^>]*>/i
function detailNormal(s){return s.replace(heroRe,'VEHICLE-HERO').replace(preloadRe,'VEHICLE-PRELOAD')}
function extract(s,re,name){const m=re.exec(s);assert.ok(m,name+' missing');return m[0]}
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
 const before=get(base,p).toString(),after=get(next,p).toString()
 if(revisedDetails.includes(p)){
  const slug=p.split('/').pop().replace('.html',''),oldArt=refProfile[slug].image,newArt=newProfile[slug].image
  assert.equal(normalize(detailNormal(before)),normalize(detailNormal(after)),'nonhero detail drift '+p)
  const oldHero=extract(before,heroRe,p),newHero=extract(after,heroRe,p)
  // These are the only permitted changes inside the hero: exact immutable
  // new art URL and geometry variables. Preserve all existing copy.
  const heroNorm=(h,art)=>h.replaceAll(art,'STUDIO-ART').replace(/(class="cv-hero-art" style=")[^"]+(")/,'$1FRAME$2')
  assert.equal(heroNorm(oldHero,oldArt),heroNorm(newHero,newArt),'unexpected vehicle hero markup changed '+p)
  assert.equal(extract(before,preloadRe,p).replaceAll(oldArt,'STUDIO-ART'),extract(after,preloadRe,p).replaceAll(newArt,'STUDIO-ART'),'preload drift '+p)
 }else assert.equal(normalize(before),normalize(after),'non-bundle vehicle HTML drift '+p)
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
assert.ok(added.every(p=>hashed(p)||revisedAssets.includes(p)),'unexpected new asset: '+added.join(','))
assert.deepEqual(added.filter(p=>!hashed(p)).sort(),revisedAssets)
assert.ok(composed,'composed directory required')
cpSync(base,composed,{recursive:true,errorOnExist:true,force:false})
copyFileSync(join(next,index),join(composed,index))
for(const p of revisedDetails){
 const original=get(base,p).toString(),candidate=get(next,p).toString()
 const patched=original.replace(heroRe,()=>extract(candidate,heroRe,p)).replace(preloadRe,()=>extract(candidate,preloadRe,p))
 assert.equal(detailNormal(patched),detailNormal(original))
 writeFileSync(join(composed,p),patched)
}
for(const p of added){mkdirSync(dirname(join(composed,p)),{recursive:true});copyFileSync(join(next,p),join(composed,p))}
const C=inventory(composed)
assert.deepEqual(C.slice().sort(),[...new Set([...A,...added])].sort())
for(const p of A)if(p!==index&&!revisedDetails.includes(p))assert.ok(get(base,p).equals(get(composed,p)),'non-home byte changed: '+p)
assert.ok(get(next,index).equals(get(composed,index)))
const sum=(r,fs)=>fs.reduce((n,p)=>n+statSync(join(r,p)).size,0)
const report={pass:true,changed:[...revisedDetails,'index.html'].sort(),rehashedVehicleHtmlDiscarded:changed.filter(p=>isVehicle(p)&&!revisedDetails.includes(p)),allPreviousUnrelatedFilesByteExact:true,retainedOldBundlePaths:removed,added,originalFiles:A.length,candidateFiles:C.length,originalHTML:A.filter(x=>x.endsWith('.html')).length,candidateHTML:C.filter(x=>x.endsWith('.html')).length,homeHTMLBytes:[Buffer.byteLength(original),Buffer.byteLength(candidate)],homeHTMLGzipBytes:[gzipSync(original).length,gzipSync(candidate).length],retainedBundleBytes:sum(base,removed),addedBundleBytes:sum(next,added),originalAssetsUnchanged:true,publicationPerformed:false,releaseAllowed:false}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(report)
