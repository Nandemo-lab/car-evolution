/** Exact comparison of V14 production and hero-only candidate staged packages. */
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {applyVehicleHeroPresentation} from './vehicle-hero-presentation.mjs'
const [base,next,out]=process.argv.slice(2)
if(!base||!next||!out)throw Error('usage: verify-vehicle-hero-package BASE CANDIDATE REPORT')
const sha=b=>createHash('sha256').update(b).digest('hex')
const read=(root,p)=>readFileSync(join(root,p))
function inventory(root,dir=root){
 return readdirSync(dir).sort().flatMap(n=>{const p=join(dir,n);return statSync(p).isDirectory()?inventory(root,p):[relative(root,p).replaceAll('\\','/')]})
}
const A=inventory(base).filter(p=>p!=='phase-n-release-manifest.json'),B=inventory(next).filter(p=>p!=='phase-n-release-manifest.json')
const profile=JSON.parse(readFileSync(new URL('../docs/operations/vehicle-hero-framing-20261223.json',import.meta.url)))
const added=Object.values(profile.vehicles).filter(v=>v.image!==v.originalImage).map(v=>v.image.slice(1)).sort()
if(added.length!==42)throw Error('expected 42 dedicated studio assets plus the unchanged Voxy master')
const existing=B.filter(p=>!added.includes(p))
if(A.length!==1596||JSON.stringify(A)!==JSON.stringify(existing)||added.some(p=>A.includes(p)||!B.includes(p)))throw Error('unexpected package inventory change')
for(const v of Object.values(profile.vehicles)){
 if(sha(read(next,v.image.slice(1)))!==v.sha256)throw Error('hero asset drift '+v.image)
 if(sha(read(next,v.originalImage.slice(1)))!==v.originalSha256)throw Error('original asset drift '+v.originalImage)
}
const lock=JSON.parse(readFileSync(new URL('../docs/operations/seo-growth-27-lock-review-20261220.json',import.meta.url))).lockReview.map(x=>x.path)
const guard='<script src="/phase-n-visibility.js"></script>'
const removeGuard=x=>{if(x.split(guard).length!==2)throw Error('missing/duplicate visibility guard');return x.replace(guard,'')}
const changed=[];let htmlDelta=0,gzipDelta=0,initialBase=0,initialNew=0
for(const p of A){
 const a=read(base,p),b=read(next,p)
 if(a.equals(b))continue
 if(!/^cars\/[a-z0-9-]+\.html$/.test(p))throw Error('nonvehicle payload changed '+p)
 const before=a.toString('utf8'),after=b.toString('utf8')
 // The standard packaging script inserts one unchanged blocking visibility
 // guard at end of head. It follows the new style in a source rebuild but
 // precedes it in a direct isolated preview patch. Every other byte matches.
 if(removeGuard(applyVehicleHeroPresentation(before,'/'+p))!==removeGuard(after))throw Error('non-hero bytes changed '+p)
 const initial=x=>/<img\b[^>]*\bid="hero-image"[^>]*\bsrc="([^"]+)"/i.exec(x)?.[1]
 const oldImage=initial(before),newImage=initial(after)
 if(oldImage)initialBase+=statSync(join(base,oldImage.replace(/^\//,''))).size
 if(!newImage)throw Error('initial image missing '+p)
 initialNew+=statSync(join(next,newImage.replace(/^\//,''))).size
 changed.push('/'+p);htmlDelta+=b.length-a.length;gzipDelta+=gzipSync(b).length-gzipSync(a).length
}
if(changed.length!==43)throw Error('expected all 43 published vehicles, no other changes')
const digest=(root,files)=>{const h=createHash('sha256');for(const p of files){const b=read(root,p);h.update(p+'\t'+b.length+'\t'+sha(b)+'\n')}return h.digest('hex')}
const report={pass:true,public:1018,vehiclePages:43,held:25,assetCount:575+added.length,files:B.length,newHeroAssets:added,changed,lockedHeroOnly:lock.filter(p=>changed.includes(p)),lockedOtherUnchanged:lock.filter(p=>!changed.includes(p)),allOriginalAssetsByteExact:true,allNonVehiclePagesByteExact:true,allOtherVehicleBytesExactExceptGuardOrder:true,htmlDelta,gzipDelta,initialHeroSourceBytesBefore:initialBase,initialHeroSourceBytesAfter:initialNew,sourcePayloadBefore:digest(base,A),sourcePayloadAfter:digest(next,B),publicationPerformed:false}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2))
