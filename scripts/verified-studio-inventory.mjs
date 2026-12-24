// The immutable production receipt is authoritative, not mutable render output.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const read = (p)=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const floor=read('../docs/operations/studio-catalogue-release-floor.json')
const profile=read('../docs/operations/vehicle-hero-framing-20261223.json').vehicles
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}'
const hash=v=>createHash('sha256').update(v).digest('hex')
if(floor.status!=='PRODUCTION_VERIFIED'||floor.approvedSource!=='f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b'||hash(stable(floor.vehicles))!=='b44a17dd624ac13e323a3643b55cbfa09157bc57ea384ea500c53131d08c04cd'||Object.keys(profile).length!==43)throw Error('Verified studio floor mismatch')
export const activeStudio=new Map()
export const retainedStudio=new Map()
for(const [slug,p] of Object.entries(floor.vehicles)){
 const row=profile[slug]
 if(!row||['image','sha256','originalImage','originalSha256'].some(k=>row[k]!==p[k]))throw Error('Studio profile differs from verified floor: '+slug)
 if(slug==='voxy'){if(p.image!==p.originalImage)throw Error('VOXY master changed');continue}
 if(!p.image.startsWith('/images/hero-studio-20261223/')||p.image===p.originalImage)throw Error('Invalid verified art: '+slug)
 activeStudio.set(p.image,{slug,sha256:p.sha256})
 // Preserve the prior two immutable images for historical rollback; never allow public references.
 if(['n-box','spacia'].includes(slug)){
  const expected={
   'n-box':'69a58219a7524b001c883518cc948fc8297d68dd49c25fb5ce4a050ce43d8c9c',
   'spacia':'f7c30af9b36208c951db7cf9f5271acaa3e19b5c06d907441f3999674d6d5661'
  }[slug]
  const path='/images/hero-studio-20261223/'+slug+'.webp'
  if(row.previousStudioImage!==path||row.previousStudioSha256!==expected)throw Error('Prior immutable image mismatch: '+slug)
  retainedStudio.set(path,expected)
 }
}
if(activeStudio.size!==42||retainedStudio.size!==2)throw Error('Studio inventory incomplete')
