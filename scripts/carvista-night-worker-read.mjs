// Read-only exact Worker identity; no update/rollback API in this module.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
export const WORKER='carvista-static'
export const BASELINE='9b06fcfb-3f79-4880-bef2-586826cdb11c'
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
export function verifyActive(deployments,version,expected){
  assert.match(expected,UUID)
  assert.equal(deployments.success,true)
  const active=deployments.result?.deployments?.[0]
  assert.ok(active && UUID.test(active.id),'exact deployment ID required')
  assert.equal(active.versions?.length,1)
  assert.equal(active.versions[0].version_id,expected)
  assert.equal(active.versions[0].percentage,100)
  assert.equal(version.success,true)
  assert.equal(version.result?.id,expected,'rollback version endpoint must return full exact ID')
  return {worker:WORKER,deploymentId:active.id,version:expected,percentage:100,versionAvailable:true}
}
export async function readActive({account,token,expected,fetcher=fetch}){
  assert.match(account,/^[a-f0-9]{32}$/)
  assert.ok(token,'protected Cloudflare token required')
  assert.match(expected,UUID)
  const base='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/'+WORKER
  const read=async path=>{
    const r=await fetcher(base+path,{method:'GET',redirect:'error',headers:{authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)})
    assert.ok(r.ok,'Cloudflare read-only API failed')
    return r.json()
  }
  const deployment=await read('/deployments?per_page=1')
  const version=await read('/versions/'+expected)
  // Recheck after the version lookup; disallow a concurrent deployment.
  const after=await read('/deployments?per_page=1')
  const first=verifyActive(deployment,version,expected),second=verifyActive(after,version,expected)
  assert.deepEqual(first,second,'active deployment changed during version lookup')
  return second
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const expected=process.env.EXPECTED_WORKER
  assert.ok(process.env.GITHUB_REF==='refs/heads/main'&&process.env.GITHUB_RUN_ATTEMPT==='1','main attempt 1 required')
  assert.equal(process.env.GITHUB_REPOSITORY,'Nandemo-lab/car-evolution')
  const result=await readActive({account:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN,expected})
  console.log(JSON.stringify(result))
}
