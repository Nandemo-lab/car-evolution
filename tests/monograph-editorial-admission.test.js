import test from 'node:test'
import assert from 'node:assert/strict'
import { admitEditorialPacket } from '../scripts/monograph-editorial-admission.mjs'
const pages=Array.from({length:1018},(_,i)=>`p${i}.html`)
const visual={targetPages:pages.slice(0,542),previewCommit:'approved'}
const stage={evidence:pages.map(path=>({path:'/'+path})),deferredWithoutRedirect:Array.from({length:25},(_,i)=>`/held${i}.html`)}
const row={id:'0123456789abcdef',productionStatus:'NOT_PUBLISHED',status:'EDITORIAL_VERIFICATION_REQUIRED',targets:['p0.html','held0.html','src/cars/example.js','new.html'],model:'test'}
const packet={schemaVersion:2,productionStatus:'NOT_PUBLISHED',rows:[row],holds:[],errors:[]}
test('scheduled review preserves existing and withheld paths and requires independent data/diagram review',()=>{
 const result=admitEditorialPacket(packet,visual,stage);assert.equal(result.status,'HOLD_EDITORIAL_REVIEW');assert.deepEqual(result.affectedDiagramPages,['p0.html']);assert.deepEqual(result.rows[0].held,['held0.html']);assert.deepEqual(result.rows[0].unknown,['new.html']);assert.equal(result.rows[0].requiresFullManifestValidation,true);assert.equal(result.rows[0].requiresNewRouteApproval,true);assert.equal(result.releaseAllowed,false)
})
test('no mutation or publication of new model, source gaps, malformed data, traversal, duplicate rows',()=>{
 const before=JSON.stringify(packet);admitEditorialPacket(packet,visual,stage);assert.equal(JSON.stringify(packet),before)
 assert.equal(admitEditorialPacket({...packet,errors:['maker unavailable']},visual,stage).status,'HOLD_SOURCE_GAPS')
 assert.equal(admitEditorialPacket({...packet,rows:[{...row,targets:[]}]},visual,stage).rows[0].requiresNewRouteApproval,true)
 for(const targets of [['../p0.html'],['/p0.html'],['https://example.com/']])assert.throws(()=>admitEditorialPacket({...packet,rows:[{...row,targets}]},visual,stage))
 assert.throws(()=>admitEditorialPacket({...packet,schemaVersion:99},visual,stage));assert.throws(()=>admitEditorialPacket({...packet,productionStatus:'PUBLISHED'},visual,stage));assert.throws(()=>admitEditorialPacket({...packet,rows:[row,row]},visual,stage));assert.throws(()=>admitEditorialPacket({...packet,rows:[{...row,productionStatus:'PUBLISHED'}]},visual,stage));assert.throws(()=>admitEditorialPacket(packet,visual,{...stage,evidence:stage.evidence.slice(1)}))
})
