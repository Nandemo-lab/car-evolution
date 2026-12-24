import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {classifyScheduledPacket} from '../scripts/trend-radar-monograph-admission.mjs'
const index=readFileSync(new URL('../docs/operations/monograph-editorial-perimeter-20261224.json',import.meta.url));const pin=JSON.parse(index)
const row={id:'0123456789abcdef',productionStatus:'NOT_PUBLISHED',status:'EDITORIAL_VERIFICATION_REQUIRED',targets:[pin.targetPages[0],'unreviewed-new-model.html','src/cars/example.js'],model:'test'}
const packet={schemaVersion:2,productionStatus:'NOT_PUBLISHED',rows:[row],holds:[],errors:[]}
test('scheduled candidate classification preserves approved boundary and never grants publishing',()=>{
 const bytes=Buffer.from(JSON.stringify(packet));const r=classifyScheduledPacket(bytes,index);assert.equal(r.releaseAllowed,false);assert.equal(r.publicationPerformed,false);assert.equal(r.rows[0].publish,false);assert.equal(r.rows[0].requiresFullInputLockRecheck,true);assert.equal(r.rows[0].requiresIndependentFactualReview,true);assert.equal(r.affectedDiagramPages.length,1);assert.equal(r.rows[0].requiresNewRouteApproval,true)
 const edited=Buffer.concat([index,Buffer.from(' ')]);assert.throws(()=>classifyScheduledPacket(bytes,edited),/perimeter changed/)
 assert.equal(classifyScheduledPacket(Buffer.from(JSON.stringify({...packet,errors:['official source unavailable']})),index).status,'HOLD_SOURCE_GAPS')
})
