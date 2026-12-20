import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PIN,archiveProof,dispatch,unplaced,seo} from '../scripts/carvista-20261220-production-evidence.mjs'
const archive=JSON.parse(readFileSync(new URL('../docs/operations/carvista-20261220-worker-evidence-chain.json',import.meta.url)))
const clone=()=>structuredClone(archive)
test('exact isolated and previous protected evidence pins',()=>{
  archiveProof(archive)
  for(const change of [
    p=>p.workerRuntimePassed=false,p=>p.localPackageBytesMatch=false,p=>p.publicPaths=1017,p=>p.candidateSlots=65,
    p=>p.previousApprovalProofByteIdentical=false,p=>p.pins.candidate.artifact++,p=>p.candidatePackageHash.digest='0'.repeat(64)
  ]){
    const p=clone();change(p);assert.throws(()=>archiveProof(p))
  }
})
test('main-only fresh dispatch with exact 64-slot rollback and stage pin',()=>{
  const p={ref:'refs/heads/main',sha:'a'.repeat(40),expected:'a'.repeat(40),worker:PIN.worker,stage:'50561904193',attempt:'1',now:Date.parse('2026-12-20T00:00:00Z')}
  dispatch(p)
  for(const q of [{ref:'refs/heads/other'},{expected:'b'.repeat(40)},{worker:'0'.repeat(36)},{stage:'50561904194'},{attempt:'2'},{now:Date.parse('2027-01-01')}])assert.throws(()=>dispatch({...p,...q}))
})
test('require all internal entry routes and four exact cash operations, no real advertising',()=>{
  const p={checked:100,expected:100,routeChecks:132,cashChecks:4,expectedCashChecks:4,externalRequestsAllowed:0,realAdClicks:0,failureCount:0,failures:[]}
  unplaced(p)
  for(const q of [{routeChecks:131},{checked:99},{cashChecks:3},{externalRequestsAllowed:1},{failureCount:1},{failures:['bad']}])assert.throws(()=>unplaced({...p,...q}))
})
test('exact SEO paths, two original CX-5 links and two additional links, no relaxed metadata',()=>{
  const p={origin:'http://127.0.0.1:4182',navigationRetries:[],externalRequestsAllowed:0,realAdClicks:0,realImpressions:0,checked:['prius','cx-5','hustler','solio','vellfire'].flatMap(name=>[390,1440].map(width=>({path:'/cars/'+name+'.html',width,terms:3,links:name==='cx-5'?4:2,metadata:true,canonical:true,noOverflow:true})))}
  seo(p,p.origin)
  for(const mutate of [
    r=>r.checked.find(x=>x.path==='/cars/cx-5.html').links=2,
    r=>r.checked[0].metadata=false,r=>r.checked.pop(),r=>r.externalRequestsAllowed=1
  ]){const r=structuredClone(p);mutate(r);assert.throws(()=>seo(r,p.origin))}
})
