import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const cli=fileURLToPath(new URL('../scripts/actions-budget-check.mjs',import.meta.url))
const snapshot=()=>({source:'official-billing-display',includedMills:12000,usedMills:7610,billableMills:0,observedAt:new Date(Date.now()-10000).toISOString(),resetAt:new Date(Date.now()+86400000).toISOString()})
const budgets=()=>({snapshot:snapshot(),reservedJobs:[{name:'health',count:13,timeoutMinutes:15,runner:'linux-standard'},{name:'radar',count:2,timeoutMinutes:20,runner:'linux-standard'}],plannedJobs:[{name:'QA reserve sample only',count:1,timeoutMinutes:60,runner:'linux-standard'}],sharedBufferMills:1000})
const run=v=>{const dir=mkdtempSync(join(tmpdir(),'carvista-budget-'));try{const p=join(dir,'input.json');writeFileSync(p,JSON.stringify(v),{mode:0o600});const r=spawnSync(process.execPath,[cli,'--input='+p],{encoding:'utf8'});assert.equal(r.stderr,'');return {code:r.status,...JSON.parse(r.stdout)}}finally{rmSync(dir,{recursive:true,force:true})}}
test('verified snapshot and explicit jobs yield only an advisory pass',()=>{
  const r=run(budgets());assert.equal(r.code,0);assert.equal(r.availableAfterReserveMills,1980);assert.equal(r.availableAfterPlanMills,1620);assert.equal(r.dispatchPerformed,false);assert.equal(r.publicationAuthorized,false)
})
test('reserve boundary, nonzero billable usage and stale snapshots exit nonzero',()=>{
  const full=budgets();full.plannedJobs[0].timeoutMinutes=330
  const charge=budgets();charge.snapshot.billableMills=1
  const stale=budgets();stale.snapshot.observedAt=new Date(Date.now()-121*60000).toISOString()
  for(const v of [full,charge,stale]){const r=run(v);assert.equal(r.code,1);assert.equal(r.status,'hold')}
})
test('missing job inventory, unknown runner and caller clock/rate overrides fail closed',()=>{
  const empty=budgets();empty.plannedJobs=[]
  const unknown=budgets();unknown.plannedJobs[0].runner='macOS'
  for(const v of [empty,unknown,{...budgets(),now:new Date().toISOString()},{...budgets(),rateMillsPerMinute:1}])assert.equal(run(v).code,1)
})
