import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { resolve, relative, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const digest=b=>createHash('sha256').update(b).digest('hex')
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
function safePath(name){return typeof name==='string' && /^[A-Za-z0-9_./-]+$/.test(name) && !name.startsWith('/') && !name.split('/').some(x=>!x||x==='.'||x==='..')}
export function verifyMonographInputLock(root,manifest,lock){
 root=resolve(root)
 assert(lock.schemaVersion===1&&lock.approvedPreview===manifest.previewCommit,'unrecognized input lock')
 const pages=Object.keys(lock.pages).sort(),targets=[...manifest.targetPages].sort()
 assert(pages.length===542&&new Set(targets).size===542&&JSON.stringify(pages)===JSON.stringify(targets),'review page perimeter drift')
 const data=Object.keys(lock.data).sort(),actual=[]
 function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);assert(!e.isSymbolicLink(),'symlink in build output');if(e.isDirectory())walk(p);else if(e.isFile()&&/\.(js|css|json)$/i.test(e.name))actual.push(relative(root,p).replaceAll('\\','/'))}}
 walk(root);actual.sort()
 assert(JSON.stringify(actual)===JSON.stringify(data),'shared asset inventory changed; independent review required')
 for(const [name,sha] of [...Object.entries(lock.pages),...Object.entries(lock.data)]){
  assert(safePath(name)&&/^[a-f0-9]{64}$/.test(sha),'unsafe lock entry')
  const path=join(root,name)
  assert(lstatSync(path).isFile()&&digest(readFileSync(path))===sha,'Source changed; re-review required: '+name)
 }
 return {pass:true,pages:pages.length,sharedAssets:data.length,approvedPreview:lock.approvedPreview,publicationPerformed:false,releaseAllowed:false}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const manifest=JSON.parse(readFileSync(new URL('./monograph-approved-ui-manifest.json',import.meta.url),'utf8'))
 const lock=JSON.parse(readFileSync(new URL('./monograph-input-lock-20261224.json',import.meta.url),'utf8'))
 console.log(JSON.stringify(verifyMonographInputLock(process.argv[2]||'dist',manifest,lock)))
}
