import {test} from 'node:test'
import assert from 'node:assert/strict'
import {verifyActive,readActive,BASELINE} from '../scripts/carvista-night-worker-read.mjs'
const deploymentId='11111111-2222-3333-4444-555555555555'
const deploy=()=>({success:true,result:{deployments:[{id:deploymentId,versions:[{version_id:BASELINE,percentage:100}]}]}})
const version=()=>({success:true,result:{id:BASELINE}})
test('exact active version and availability',()=>assert.deepEqual(verifyActive(deploy(),version(),BASELINE),{worker:'carvista-static',deploymentId,version:BASELINE,percentage:100,versionAvailable:true}))
test('prefix is not accepted',()=>assert.throws(()=>verifyActive(deploy(),version(),BASELINE.slice(0,8))))
test('partial split rejects',()=>{const d=deploy();d.result.deployments[0].versions[0].percentage=99;assert.throws(()=>verifyActive(d,version(),BASELINE))})
test('wrong returned version rejects',()=>assert.throws(()=>verifyActive(deploy(),{success:true,result:{id:deploymentId}},BASELINE)))
test('read-only exact scoped calls reject concurrent deployment',async()=>{let n=0;await assert.rejects(readActive({account:'a'.repeat(32),token:'mock',expected:BASELINE,fetcher:async(url,opts)=>{assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.ok(url.includes('/workers/scripts/carvista-static/'));const d=deploy();if(++n===3)d.result.deployments[0].id='f'.repeat(8)+'-2222-3333-4444-555555555555';return {ok:true,json:async()=>n===2?version():d}}}),/changed during/)})
test('failed version lookup rejects',async()=>{let n=0;await assert.rejects(readActive({account:'a'.repeat(32),token:'mock',expected:BASELINE,fetcher:async()=>({ok:++n===1,json:async()=>deploy()})}),/read-only API failed/)})
