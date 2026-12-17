import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindLegacyAffiliateVisibility} from '../src/legacy-affiliate-visibility.js'
import {approvedCarnextPartner,approvedCarnextMat} from '../src/carnext-attribution.js'
const path='/cars/noah.html'
function fixture(){
  const mat=encodeURIComponent(approvedCarnextMat)
  const anchor={href:'https://px.a8.net/svt/ejp?a8mat='+mat,isConnected:true,closest(){return this}}
  const wrapper={dataset:{referral:'valuation',offer:'vehicle-valuation',partner:approvedCarnextPartner,placement:'replacement-decision',slot:'car-before-back-home'},
    contains:a=>a===anchor,querySelectorAll:()=>[anchor],querySelector:()=>({src:'https://www10.a8.net/0.gif?a8mat='+mat})}
  let wrappers=[wrapper],events=[],view,changed,stopped=0,disconnects=0
  const options={Mutation:class {constructor(cb){changed=cb}observe(){}disconnect(){disconnects++}},
    observeView(a,cb){assert.equal(a,anchor);view=cb;return ()=>{stopped++}}}
  const root={querySelectorAll:()=>wrappers,documentElement:{}}
  const track=(name,params)=>events.push({name,params})
  return {root,anchor,wrapper,track,options,events,view:()=>view?.(),change:()=>changed?.(),set:w=>{wrappers=w;changed?.()},counts:()=>[stopped,disconnects]}
}
test('legacy view reports once with exact placement and no advertiser URL or user input',()=>{
  const f=fixture();bindLegacyAffiliateVisibility(f.root,path,f.track,f.options)
  f.view();f.view();f.change()
  assert.deepEqual(f.events,[{name:'view_legacy_affiliate',params:{offer:'vehicle-valuation',partner:approvedCarnextPartner,page_path:path,placement:'replacement-decision',placement_slot:'car-before-back-home'}}])
  assert.deepEqual(f.counts(),[1,1])
})
test('not approved, duplicate, detached, wrong creative or disposed never emit',()=>{
  for(const kind of ['wrong-path','duplicate','late-duplicate','detached','forged','disposed']){
    const f=fixture()
    if(kind==='duplicate')f.set([f.wrapper,f.wrapper])
    const stop=bindLegacyAffiliateVisibility(f.root,kind==='wrong-path'?'/cars/yaris.html':path,f.track,f.options)
    if(kind==='late-duplicate')f.set([f.wrapper,f.wrapper])
    if(kind==='detached')f.anchor.isConnected=false
    if(kind==='forged')f.anchor.href='https://example.com/'
    if(kind==='disposed')stop()
    f.view();assert.equal(f.events.length,0,kind)
  }
})
test('late-rendered legacy ad is bound only after exact authorized creative appears',()=>{
  const f=fixture();f.set([])
  bindLegacyAffiliateVisibility(f.root,path,f.track,f.options)
  f.view();assert.equal(f.events.length,0)
  f.set([f.wrapper]);f.view();assert.equal(f.events.length,1)
})
import {summarizeLegacyVisibility} from '../src/managed-visibility-kpi.js'
test('legacy dwell export needs settled post-instrumentation window and exact approved slots',()=>{
  const row={partner:approvedCarnextPartner,pagePath:path,slot:'car-before-back-home',device:'mobile',views:4,clicks:1}
  const input={start:'2026-12-19',end:'2026-12-20',timezone:'Asia/Tokyo',eventLiveOn:'2026-12-18',settledThrough:'2026-12-20',complete:true,rows:[row]}
  const result=summarizeLegacyVisibility(input,'2026-12')
  assert.equal(result.byDevice.mobile.clickEventsPerDwellEvent,.25)
  assert.equal(summarizeLegacyVisibility({...input,settledThrough:'2026-12-19'},'2026-12').views,null)
  assert.throws(()=>summarizeLegacyVisibility({...input,rows:[{...row,pagePath:'/cars/yaris.html'}]},'2026-12'))
})
