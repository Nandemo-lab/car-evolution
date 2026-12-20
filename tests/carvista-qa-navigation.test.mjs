import test from 'node:test'
import assert from 'node:assert/strict'
import {navigateQaInteraction,retryGuardedHydration,openGuardedManagedPage} from '../scripts/carvista-qa-navigation.mjs'
const origin='https://carvista.jp',path='/example.html',timeout=(tag,ms)=>Object.assign(new Error('page.'+tag+': Timeout '+ms+'ms exceeded.'),{name:'TimeoutError'})
const page={viewportSize:()=>({width:390}),goto:async()=>({status:()=>200}),waitForFunction:async()=>{},close:async()=>{}}
test('native interactions only exact origin; one retry for live navigation timeout; local no retry',async()=>{
 const retries=[];let calls=0
 const p={...page,goto:async()=>{calls++;if(calls===1)throw timeout('goto',30000);return {status:()=>200}}}
 await navigateQaInteraction({page:p,origin,url:origin+path,retries})
 assert.deepEqual(retries,[{path,width:390,reason:'navigation-timeout',passed:true}])
 assert.equal(calls,2)
 await assert.rejects(navigateQaInteraction({page:p,origin,url:'https://px.a8.net/fixture',retries}))
 assert.equal(calls,2)
 const fail={...page,goto:async()=>{throw timeout('goto',30000)}}
 await assert.rejects(navigateQaInteraction({page:fail,origin:'http://127.0.0.1:4182',url:path,retries:[]}))
 await assert.rejects(navigateQaInteraction({page:fail,origin,url:path,retries}))
})
test('fresh guarded page required for one hydration retry; semantic errors never retried',async()=>{
 const retries=[];let fresh=0,closed=0,inspected=0
 const params={origin,path,error:timeout('waitForFunction',10000),inspect:async p=>{inspected++},freshPage:async()=>{fresh++;return {...page,close:async()=>{closed++}}},retries}
 await retryGuardedHydration(params);assert.equal(fresh,1);assert.equal(closed,1);assert.equal(inspected,1);assert.equal(retries[0].passed,true)
 await assert.rejects(retryGuardedHydration(params))
 await assert.rejects(retryGuardedHydration({...params,path:'/two.html',error:new Error('canonical mismatch')}))
 assert.equal(fresh,1)
})
test('managed fresh page navigation keeps guarded context and exact origin',async()=>{
 let fresh=0,oldClosed=0;const retries=[]
 const old={...page,goto:async()=>{throw timeout('goto',30000)},close:async()=>oldClosed++}
 const context={newPage:async()=>{fresh++;return page}}
 const opened=await openGuardedManagedPage({origin,path,width:390,page:old,context,retries})
 assert.equal(opened.page,page);assert.equal(fresh,1);assert.equal(oldClosed,1);assert.equal(retries[0].passed,true)
 await assert.rejects(openGuardedManagedPage({origin,path:'https://px.a8.net/fixture',width:390,page:old,context,retries}))
 assert.equal(fresh,1)
})
