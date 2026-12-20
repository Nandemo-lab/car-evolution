import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PIN,EVIDENCE,archiveProof,dispatch,newReports} from '../scripts/carvista-20261220-consolidated-production-evidence.mjs'
const archive=JSON.parse(readFileSync(new URL('../docs/operations/carvista-20261220-consolidated-worker-evidence-chain.json',import.meta.url)))
test('strict independent Worker archive chain and exact package digest',()=>{
  archiveProof(archive)
  for(const mutate of [
    p=>p.workerRuntimePassed=false,p=>p.isolatedPackageDigestVerified=false,p=>p.candidatePackageHash.digest='0'.repeat(64),
    p=>p.packageDigestAlgorithm='other',p=>p.pins.candidate.artifact++,p=>p.publicPaths=1017,p=>p.heldPaths=24,p=>p.candidateSlots=65,
    p=>p.previousApprovalProofByteIdentical=false,p=>p.eveningRouteConditions=9,p=>p.realAdClicks=1,p=>p.publicationPerformed=true
  ]){const p=structuredClone(archive);mutate(p);assert.throws(()=>archiveProof(p))}
})
test('main-only first attempt and exact stage/rollback',()=>{
  const p={ref:'refs/heads/main',sha:'a'.repeat(40),expected:'a'.repeat(40),worker:PIN.worker,stage:String(EVIDENCE.candidate.run),attempt:'1',now:Date.parse('2026-12-20T12:00Z')}
  dispatch(p)
  for(const changes of [{ref:'refs/heads/develop'},{attempt:'2'},{expected:'b'.repeat(40)},{stage:'50604826855'},{worker:'other'},{now:Date.parse('2027-01-01')}])assert.throws(()=>dispatch({...p,...changes}))
})
function reports(){
  const e={origin:'http://127.0.0.1:4183',pageChecks:8,routeChecks:10,externalAllowed:0,realAdClicks:0,realImpressions:0,failures:[]}
  const r={pages:46,expectedPages:46,clicks:66,expectedClicks:66,externalAllowed:0,adClicks:0,failures:[]}
  const d={results:['trade-in-vs-separate-sale','voxy-80-used-check','n-box-jf1-used-check','tanto-l375s-vs-la600s','solio-ma36s-vs-ma37s','alphard-20-vs-30','harrier-30-vs-60','noah-70-vs-80','n-box-jf1-vs-jf3','parking-clearance'].flatMap(slug=>[375,390,430,1440].map(width=>({slug,width,passed:true})))}
  return [e,r,d,e.origin]
}
test('require exact browser scopes, route counts, decision slugs and widths',()=>{
  newReports(...reports())
  for(const mutate of [
    ([e])=>e.routeChecks--,([e])=>e.realImpressions++,([e])=>e.origin='https://unknown.invalid',
    ([e,r])=>r.clicks--,([e,r])=>r.externalAllowed++,([e,r])=>r.adClicks++,
    ([e,r,d])=>d.results.pop(),([e,r,d])=>d.results[0].passed=false,
    ([e,r,d])=>d.results[0].slug='wrong',([e,r,d])=>d.results[0].width=600,
    ([e,r,d])=>d.results[0]=d.results[1]
  ]){const p=reports();mutate(p);assert.throws(()=>newReports(...p))}
})
test('protected manual release workflow and same-run proof gate retained',()=>{
  const y=readFileSync(new URL('../.github/workflows/carvista-20261220-consolidated-production.yml',import.meta.url),'utf8')
  assert.match(y,/on:\s*\n\s+workflow_dispatch:/);assert.doesNotMatch(y,/^\s{2}(push|schedule|pull_request):/m)
  assert.match(y,/environment: carvista-production/);assert.match(y,/group: carvista-static-production/)
  assert.match(y,/cancel-in-progress: false/);assert.match(y,/needs: preapproval/)
  assert.match(y,/timeout-minutes: 70/);assert.match(y,/timeout-minutes: 80/)
  assert(y.includes(PIN.source)&&y.includes(PIN.previousSource)&&y.includes(PIN.worker.slice(0,8)))
  assert(y.indexOf('proof-verify')>0&&y.indexOf('proof-verify')<y.indexOf('wrangler@4.169.0 deploy'))
  assert.match(y,/wrangler@4\.169\.0 rollback/)
})
