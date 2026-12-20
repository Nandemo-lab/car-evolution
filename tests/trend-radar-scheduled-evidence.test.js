import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {scheduledResearchWindow,validateScheduledTrendEvidence} from '../scripts/trend-radar-scheduled-evidence.mjs'
const makers=['Toyota','Honda','Nissan','Suzuki','Daihatsu','Mazda','Subaru','Mitsubishi']
const config={lookbackDays:28,officialSources:makers.map(maker=>({maker,url:`https://${maker.toLowerCase()}.example/news`}))}
const run={workflow_id:400634278,id:123,run_attempt:1,head_sha:'a'.repeat(40),event:'schedule',head_branch:'main',status:'completed',conclusion:'success',run_started_at:'2026-12-22T15:20:00Z',updated_at:'2026-12-22T15:30:00Z'}
const artifact={id:456,workflow_run:{id:123},size_in_bytes:1234,expired:false,name:'trend-radar-complete-123',created_at:'2026-12-22T15:29:00Z'}
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,16)
const result={due:true,mode:'live',generatedAt:'2026-12-22T15:21:00Z',lookbackDays:28,sources:config.officialSources.map(e=>({type:'official',name:e.maker,url:e.url,ok:true,discovered:0,checked:0,matches:0,listingCoverage:{complete:true}})),candidates:[],holds:[],errors:[],fingerprint:hash('')}
const packet={schemaVersion:2,generatedAt:result.generatedAt,mode:'live',rows:[],unchanged:[],backlog:[],holds:[],errors:[],productionStatus:'NOT_PUBLISHED'}
const base={dateJst:'2026-12-23',run,artifact,result,packet,config}
test('JST fortnightly window agrees with the main anchor, rejects the off-week date and distinguishes recovery',()=>{
 assert.deepEqual(scheduledResearchWindow('2026-12-23'),{start:'2026-12-22T15:17:00.000Z',regularWeekEndExclusive:'2026-12-29T15:17:00.000Z',recoveryWeekEndExclusive:'2027-01-05T15:17:00.000Z'})
 for(const d of ['2026-12-30','2026-12-24','2026-11-31'])assert.throws(()=>scheduledResearchWindow(d))
 const shift=x=>new Date(Date.parse(x)+7*86400000).toISOString()
 const recovered=validateScheduledTrendEvidence({...base,run:{...run,run_started_at:shift(run.run_started_at),updated_at:shift(run.updated_at)},artifact:{...artifact,created_at:shift(artifact.created_at)},result:{...result,generatedAt:shift(result.generatedAt)},packet:{...packet,generatedAt:shift(packet.generatedAt)}})
 assert.equal(recovered.executionWindow,'recovery-week')
})
test('successful zero-candidate report with eight makers is eligible for review, not automatic publication',()=>{
 const x=validateScheduledTrendEvidence(base)
 assert.equal(x.status,'scheduled-research-evidence-consistent')
 assert.equal(x.officialMakers.length,8)
 assert.equal(x.candidateCountZeroIsNotFailure,true)
 assert.equal(x.automaticOperationComplete,false)
 assert.equal(x.authenticationOfArtifactBytesByThisValidator,false)
 assert.equal(x.publicationAuthorized,false);assert.equal(x.dispatched,false)
})
test('manual workflow, wrong SHA/metadata, expired duplicate artifact and failed coverage cannot pass',()=>{
 for(const changes of [
  {run:{...run,event:'workflow_dispatch'}},{run:{...run,head_branch:'dev'}},{run:{...run,head_sha:'abc'}},{run:{...run,conclusion:'failure'}},
  {artifact:{...artifact,workflow_run:{id:321}}},{artifact:{...artifact,expired:true}},{artifact:{...artifact,name:'trend-radar-degraded-123'}},
  {result:{...result,mode:'fixture'}},{result:{...result,due:false}},{result:{...result,errors:['failure']}},
  {result:{...result,sources:result.sources.slice(1)}},{result:{...result,sources:[...result.sources.slice(1),result.sources[1]]}},
  {result:{...result,sources:[{...result.sources[0],listingCoverage:{complete:false}},...result.sources.slice(1)]}},
  {result:{...result,sources:[{...result.sources[0],discovered:2,checked:1},...result.sources.slice(1)]}},
  {packet:{...packet,productionStatus:'PUBLISHED'}},
 ])assert.throws(()=>validateScheduledTrendEvidence({...base,...changes}))
})
test('editor handoff accounts for every official revision once and preserves unresolved holds',()=>{
 const c={maker:'Toyota',model:'Mock model',url:'https://toyota.example/news/mock',date:'2026-12-19',evidence:'official-detail',evidenceRevision:'b'.repeat(64)}
 const stableId=hash(c.maker+'|'+c.model+'|'+c.url)
 const r={...result,candidates:[c],holds:[{maker:'Honda',reason:'unconfirmed domestic condition'}],fingerprint:hash(`${c.model}|${c.url}|${c.date}|${c.evidenceRevision}`)}
 const row={id:stableId,sourceUrl:c.url,revision:c.evidenceRevision}
 const p={...packet,rows:[row],holds:r.holds}
 const good=validateScheduledTrendEvidence({...base,result:r,packet:p})
 assert.equal(good.editorialRows,1);assert.equal(good.heldItems,1)
 for(const bad of [{...p,rows:[]},{...p,unchanged:[row]},{...p,rows:[{...row,revision:'c'.repeat(64)}]},{...p,holds:[]}])assert.throws(()=>validateScheduledTrendEvidence({...base,result:r,packet:bad}))
 assert.throws(()=>validateScheduledTrendEvidence({...base,result:{...r,fingerprint:'x'},packet:p}))
})
