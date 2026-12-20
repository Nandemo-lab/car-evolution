import test from 'node:test'
import assert from 'node:assert/strict'
import {assessActionsBudget} from '../src/actions-budget-guard.js'
const input={snapshot:{source:'official-billing-display',includedMills:12000,usedMills:7610,billableMills:0,observedAt:'2026-12-19T01:22:00Z',resetAt:'2027-01-01T00:00:00Z'},now:'2026-12-19T01:23:00Z',reservedJobs:[{name:'daily health, including possible missed day',count:13,timeoutMinutes:15},{name:'weekly trend, including off-week recovery',count:2,timeoutMinutes:20}],plannedJobs:[],sharedBufferMills:1000}
test('reserves full maximum job runtimes and separate shared buffer; no authorization',()=>{
  const a=assessActionsBudget(input)
  assert.equal(a.remainingMills,4390)
  assert.equal(a.reservedMinutes,235)
  assert.equal(a.reservedMills,1410)
  assert.equal(a.availableAfterReserveMills,1980)
  assert.equal(a.status,'within-planning-estimate')
  assert.equal(a.dispatchPerformed,false)
  assert.equal(a.publicationAuthorized,false)
})
test('a costly check is held before consuming reserve',()=>{
  const a=assessActionsBudget({...input,plannedJobs:[{name:'candidate QA',count:2,timeoutMinutes:180}]})
  assert.equal(a.status,'hold')
  assert.ok(a.reasons.includes('reserve-or-free-limit-at-risk'))
})
test('a stale or future billing observation, or crossed month, is held',()=>{
  for(const now of ['2026-12-19T03:23:00Z','2026-12-19T01:00:00Z','2027-01-01T00:00:00Z'])assert.equal(assessActionsBudget({...input,now}).status,'hold')
})
test('unknown charges or a positive billable charge cannot release a job',()=>{
  assert.equal(assessActionsBudget({...input,snapshot:{...input.snapshot,billableMills:null}}).status,'hold')
  assert.equal(assessActionsBudget({...input,snapshot:{...input.snapshot,billableMills:1}}).status,'hold')
})
test('unknown limits, missing reserve buffer or fractional runner estimate fail closed',()=>{
  for(const x of [{...input,snapshot:{...input.snapshot,usedMills:null}},{...input,sharedBufferMills:0},{...input,reservedJobs:[]},{...input,plannedJobs:[{name:'unverified',count:1,timeoutMinutes:1.2}]}])assert.equal(assessActionsBudget(x).status,'hold')
})
test('equality at reserve boundary is also a hold',()=>{
  const a=assessActionsBudget({...input,plannedJobs:[{name:'all optional budget',count:1,timeoutMinutes:330}]})
  assert.equal(a.availableAfterPlanMills,0)
  assert.equal(a.status,'hold')
})
