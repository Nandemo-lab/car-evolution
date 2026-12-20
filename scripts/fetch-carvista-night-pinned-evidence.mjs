// Read-only acquisition for same-run QA reuse. No token is sent to the
// artifact host; only three pre-reviewed artifacts and two runs are queried.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const api='https://api.github.com/repos/Nandemo-lab/car-evolution'
const repoId=1307734148
const qa={run:50637314626,sha:'9035f27e07f1804baba44252d21749e4ba51768f',workflow:'carvista-night-guarded-full-qa.yml'}
const previous={run:50613549802,sha:'45a984263d07572e04a903e5d2e6d5777ddb9b6f',workflow:'carvista-20261220-consolidated-production.yml'}
const pins=Object.freeze([
  {key:'qa',...qa,id:17371041017,name:'carvista-night-guarded-full-qa-proof',digest:'5e6c56c524cd1ecde4b3c23da21b89a446ce164c7c0165ddff943036e01c44b1'},
  {key:'previous',...previous,id:17366324475,name:'carvista-20261220-consolidated-production-evidence',digest:'98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a'},
  {key:'previous-pre',...previous,id:17360978513,name:'carvista-20261220-consolidated-same-run-preapproval',digest:'4f71dc4b2da895abcccfd2ef01b390bdc0c95979c3ef3fd311d1c82d87b20e38'}
])
const hash=b=>createHash('sha256').update(b).digest('hex')
const timeout=()=>AbortSignal.timeout(20000)
export function validateRun(pin,r){
  assert.equal(r.id,pin.run);assert.equal(r.head_sha,pin.sha)
  assert.equal(r.path,'.github/workflows/'+pin.workflow)
  assert.equal(r.head_branch,'main');assert.equal(r.event,'workflow_dispatch')
  assert.equal(r.status,'completed');assert.equal(r.conclusion,'success');assert.equal(r.run_attempt,1)
  assert.equal(r.repository?.id,repoId);assert.equal(r.head_repository?.id,repoId)
}
export function validateArtifact(pin,a,now){
  assert.equal(a.id,pin.id);assert.equal(a.name,pin.name);assert.equal(a.digest,'sha256:'+pin.digest)
  assert.equal(a.expired,false);assert(Number.isSafeInteger(a.size_in_bytes)&&a.size_in_bytes>0&&a.size_in_bytes<=2_000_000)
  assert(now<Date.parse(a.expires_at),'Pinned artifact expired')
  assert.equal(a.workflow_run?.id,pin.run);assert.equal(a.workflow_run?.head_sha,pin.sha)
  assert.equal(a.workflow_run?.head_branch,'main');assert.equal(a.workflow_run?.repository_id,repoId);assert.equal(a.workflow_run?.head_repository_id,repoId)
}
function safeDownloadUrl(value){
  const url=new URL(value)
  // GitHub's signed artifact redirect is authoritative, but credentials
  // are not forwarded and non-HTTPS or credential-bearing URLs are denied.
  assert(url.protocol==='https:'&&!url.username&&!url.password&&!url.port,'Unsafe artifact download redirect')
  return url.href
}
// Read bounded body rather than accepting an unbounded ZIP download.
async function readBounded(response,limit){
  const length=response.headers.get('content-length')
  if(length!==null)assert(Number(length)<=limit,'Evidence body too large')
  const stream=response.body?.getReader()
  assert(stream,'Missing evidence content')
  const parts=[];let total=0
  try{for(;;){const {value,done}=await stream.read();if(done)break;total+=value.byteLength;assert(total<=limit,'Evidence body too large');parts.push(Buffer.from(value))}}
  finally{await stream.cancel().catch(()=>{});stream.releaseLock()}
  return Buffer.concat(parts)
}
export async function acquireEvidence(directory,token,{fetcher=fetch,now=Date.now(),writer=writeFile}={}){
  assert(typeof token==='string'&&token.length>0,'Read-only GitHub token required')
  const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}
  const get=async path=>{
    const response=await fetcher(api+path,{headers,redirect:'error',signal:timeout()})
    assert(response.ok,'Pinned GitHub metadata unavailable')
    return JSON.parse(await readBounded(response,2_000_000))
  }
  const runs=new Map()
  // Fail before writing an accepted archive if either run/metadata changes.
  const pending=[]
  for(const pin of pins){
    if(!runs.has(pin.run)){const r=await get('/actions/runs/'+pin.run);validateRun(pin,r);runs.set(pin.run,r)}
    const a=await get('/actions/artifacts/'+pin.id);validateArtifact(pin,a,now)
    const response=await fetcher(api+'/actions/artifacts/'+pin.id+'/zip',{headers,redirect:'manual',signal:timeout()})
    assert.equal(response.status,302,'Pinned download redirect unavailable')
    const url=safeDownloadUrl(response.headers.get('location'))
    const zip=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(60000)})
    assert(zip.ok,'Pinned artifact download failed')
    const bytes=await readBounded(zip,2_000_000)
    assert.equal(hash(bytes),pin.digest,'Pinned ZIP SHA256 mismatch')
    pending.push([pin.key+'.zip',bytes],[pin.key+'-artifact.json',JSON.stringify(a)])
  }
  pending.push(['qa-run.json',JSON.stringify(runs.get(qa.run))],['previous-run.json',JSON.stringify(runs.get(previous.run))])
  await mkdir(directory,{recursive:true})
  for(const [name,data] of pending)await writer(join(directory,name),data,{flag:'wx',mode:0o600})
  return {artifacts:pins.map(p=>p.id),archivesVerified:3,outboundRequests:11,publicationPerformed:false}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    assert(process.argv.length===3,'Usage: node scripts/fetch-carvista-night-pinned-evidence.mjs EMPTY_EVIDENCE_DIR')
    const result=await acquireEvidence(process.argv[2],process.env.GH_TOKEN)
    console.log(JSON.stringify(result))
  }catch(error){
    // Do not print provider errors or URLs (a signed redirect is secret).
    console.error('BLOCKED: pinned evidence acquisition or validation failed.')
    process.exitCode=1
  }
}
