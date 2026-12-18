import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PIN,EVIDENCE,dispatch,archiveProof,growth} from '../scripts/carvista-64-production-evidence.mjs'
const base={ref:'refs/heads/main',sha:'a'.repeat(40),expected:'a'.repeat(40),worker:PIN.worker,stage:String(EVIDENCE.candidate.run),attempt:'1',now:Date.parse('2026-12-19T00:00:00Z')}
test('wrong main, attempt, SHA, stage, Worker and expiry are refused',()=>{
  dispatch(base)
  for(const mod of [{ref:'refs/heads/candidate'},{attempt:'2'},{expected:'b'.repeat(40)},{stage:'50293549994'},{worker:'6016fa96-d4ac-4a03-8261-9397a7a985bd'},{now:Date.parse('2027-01-01T00:00:00Z')}])
    assert.throws(()=>dispatch({...base,...mod}))
})
const proof=JSON.parse(readFileSync(new URL('../docs/operations/64-candidate-evidence-chain-20261219.json',import.meta.url)))
test('actual offline 64-slot evidence-chain pins, scope, and no deployment verified',()=>{
  archiveProof(proof)
  for(const mod of [{candidateSlots:63},{heldPaths:24},{realAdClicks:1},{publicationPerformed:true},{formalProductionPreapproval:true},{lastVerifiedWorker:'old'}])
    assert.throws(()=>archiveProof({...proof,...mod}))
  const altered=structuredClone(proof);altered.pins.candidate.sha256='0'.repeat(64);assert.throws(()=>archiveProof(altered))
})
test('extra business and privacy navigation, width and non-ad test boundary enforced',()=>{
  const r={source:PIN.source,carHubs:15,additionalHubWidths:39,indexValueWidths:6,privacyWidths:3,twoCarWidths:3,familyBudgetWidths:3,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0}
  growth(r)
  for(const change of [{additionalHubWidths:38},{privacyWidths:0},{twoCarWidths:0},{externalRequestsAllowed:1},{realImpressions:1},{source:PIN.previousSource}])assert.throws(()=>growth({...r,...change}))
})
test('manual production only after same-run preapproval; exact new and rollback source and slots',()=>{
  const y=readFileSync(new URL('../.github/workflows/measured-growth-1018-production.yml',import.meta.url),'utf8')
  const [pre,protectedJob]=y.split('\n  deploy:\n')
  assert.match(pre,/workflow_dispatch:/)
  assert.doesNotMatch(pre,/wrangler@4\.169\.0 deploy|CLOUDFLARE_API_TOKEN:|CARVISTA_CF_DEPLOY_TOKEN/)
  assert.match(protectedJob,/needs: preapproval/)
  assert.match(protectedJob,/environment: carvista-production/)
  assert.match(protectedJob,/github.ref == 'refs\/heads\/main'/)
  assert.match(protectedJob,/proof-verify preapproval/)
  assert(protectedJob.indexOf('proof-verify preapproval')<protectedJob.indexOf('wrangler@4.169.0 deploy'))
  assert.match(pre,/release-staged 48 4/)
  assert.match(protectedJob,/release-staged 48 4/)
  assert.match(protectedJob,/release-baseline 48 3/)
  assert.match(protectedJob,/wrangler@4\.169\.0 rollback/)
  assert.match(protectedJob,/live-new-growth-interactions\.json/)
  assert.match(pre,/staged-new-growth-interactions\.json/)
  assert.match(pre,/verify-carvista-64-evidence\.py/)
  for(const text of [pre,protectedJob]){
    assert.match(text,new RegExp(PIN.source))
    assert.match(text,new RegExp(PIN.previousSource))
    assert.match(text,/voxy-90-gas-vs-hybrid-choice --check/)
    assert.match(text,/sienta-10-gas-vs-hybrid-choice --check/)
  }
})
