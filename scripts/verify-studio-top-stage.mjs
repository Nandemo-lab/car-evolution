// Verify staged 1,018-URL package, exact V17 payload except new home and
// appended content-addressed files. This test does not deploy.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [base,next,rawReport,out]=process.argv.slice(2)
const sha=b=>createHash('sha256').update(b).digest('hex')
const inventory=(root,dir=root)=>readdirSync(dir).sort().flatMap(n=>{
 const p=join(dir,n);return statSync(p).isDirectory()?inventory(root,p):[relative(root,p).replaceAll('\\','/')]
}).filter(p=>p!=='phase-n-release-manifest.json').sort()
const A=inventory(base),B=inventory(next),newFiles=B.filter(p=>!A.includes(p))
const raw=JSON.parse(readFileSync(rawReport))
assert.equal(raw.pass,true)
assert.deepEqual(newFiles,raw.added.slice().sort())
assert.deepEqual(A,B.filter(p=>!newFiles.includes(p)))
const get=(r,p)=>readFileSync(join(r,p))
const changed=A.filter(p=>!get(base,p).equals(get(next,p)))
assert.deepEqual(changed,raw.changed.slice().sort())
const compareParts=(a,b)=>{const x=a.split('/'),y=b.split('/');for(let i=0;i<Math.min(x.length,y.length);i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1}return x.length-y.length}
const digest=(r,files)=>{const h=createHash('sha256');for(const p of files.slice().sort(compareParts)){const b=get(r,p);h.update(p+'\t'+b.length+'\t'+sha(b)+'\n')}return h.digest('hex')}
const baselinePayload=digest(base,A)
assert.equal(baselinePayload,'4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775','actual published V17 payload mismatch')
assert.equal(A.length,1638)
const manifest=JSON.parse(get(next,'phase-n-release-manifest.json'))
assert.equal(manifest.stagedUrlCount,1018)
assert.equal(manifest.addedUrlCount,0)
assert.equal(manifest.publicationPerformed,false)
assert.equal(manifest.indexingPerformed,false)
assert.equal(manifest.approvalState,'OWNER_APPROVAL_REQUIRED')
const report={pass:true,baselinePayload,candidatePayload:digest(next,B),baselineFiles:A.length,candidateFiles:B.length,publicUrls:manifest.stagedUrlCount,addedUrls:manifest.addedUrlCount,withheldUrls:manifest.deferredUrlCount,allOriginalAssetsByteExact:true,changed,newFiles,releaseAllowed:false}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(report)
