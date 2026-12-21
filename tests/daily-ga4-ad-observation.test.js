import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {DAILY_AD_GROUPS as groups,DAILY_AD_DEFINITION,collectDailyGa4AdObservation as collect,validateDailyAdRequest as validate} from '../src/daily-ga4-ad-observation.js'
import {collectCarvistaGoogle} from '../src/free-google-kpi.js'
const w={start:'2026-12-21',end:'2026-12-22'}, base={window:w,asOfDate:'2026-12-24',settledThrough:'2026-12-22',partnerRegistered:true}
const report=(metric,rows=[['20261221',4],['20261222',0]],patch={})=>({status:'retrieved',rowsTruncated:false,rowCount:rows.length,rows:rows.map(([d,n])=>({keys:[d],values:{[metric]:n}})),quality:{timezone:'Asia/Tokyo',thresholded:false,dataLossFromOtherRow:false,samplingMetadataPresent:false},...patch})
test('fixed scope is exact reviewed valuation 12, purchase 48, insurance 4 with no overlap',()=>{
 assert.deepEqual(groups.map(g=>g.paths.length),[12,48,4]);assert.equal(new Set(groups.flatMap(g=>g.paths)).size,64)
 const actual=groups.map(g=>createHash('sha256').update([...g.paths].sort().join('\n')+'\n').digest('hex'))
 assert.deepEqual(actual,['516248ab540ddb5fe5d7acc0a8b453beeb540ed398dc3be34dd76af8830523d2','83b472fd6cf97575e1bfa40fdd498e3fd0c2701d9376ee7a2eb0948030e17df6','ea8dc26b7abcaa12e96becf7e1af265a3f628a1cb2f22e8dac56fb83f1d8dd35'])
})
test('nine canonical-host queries, path and partner dimensions, explicit zero preserved',async()=>{
 const calls=[];const r=await collect({...base,run:async(...args)=>{calls.push(args);return report(args[2][0])}})
 assert.equal(calls.length,9);assert.equal(r.status,'reported-daily-rows-complete');assert.equal(r.days[1].ga4.programs[1].clickEvents,0)
 for(let i=0;i<3;i++){
  const g=groups[i];assert.deepEqual(calls[3*i][1],['date'])
  const pathFilter=calls[3*i][3].andGroup.expressions
  assert.deepEqual(pathFilter[0].filter,{fieldName:'hostName',inListFilter:{values:['carvista.jp'],caseSensitive:true}})
  assert.deepEqual(pathFilter[1].filter.inListFilter.values,g.paths)
  for(let j=1;j<3;j++){
   const filters=calls[3*i+j][3].andGroup.expressions
   assert.deepEqual(filters[0].andGroup.expressions,pathFilter)
   assert.deepEqual(filters[2].filter.inListFilter.values,[g.ga4Partner])
  }
 }
 assert.equal(groups[1].ga4Partner,'a8_idom_stock_inquiry_04_0916')
 assert.deepEqual(calls[1][3].andGroup.expressions[1].filter.inListFilter.values,['view_legacy_affiliate','view_managed_affiliate'])
 assert.equal(r.site,'carvista.jp');assert.equal(r.ga4Property,'549213202');assert.equal(r.days[0].ga4.definitionId,DAILY_AD_DEFINITION)
})
test('unregistered partner makes only three PV requests, unknown event values',async()=>{
 let n=0;const r=await collect({...base,partnerRegistered:false,run:async(_w,_d,m)=>{n++;return report(m[0])}})
 assert.equal(n,3);assert.equal(r.days[0].ga4.complete,false);assert.equal(r.days[0].ga4.programs[0].clickEvents,null)
})
test('missing, duplicate, sampled or truncated daily row stays unknown',async()=>{
 for(const make of [m=>report(m,[['20261221',4]]),m=>report(m,[['20261221',4],['20261221',5]]),m=>report(m,undefined,{quality:{timezone:'Asia/Tokyo',samplingMetadataPresent:true}}),m=>report(m,undefined,{rowsTruncated:true}),m=>report(m,undefined,{quality:{timezone:'America/Los_Angeles',samplingMetadataPresent:false}})]){
   const r=await collect({...base,run:async(_w,_d,m)=>make(m[0])})
   assert.equal(r.status,'hold-missing-or-unreconciled-daily-rows');assert.equal(r.days[1].ga4.programs[0].adPageViews,null)
 }
})
test('only complete verified settled JST window accepted',async()=>{
 for(const bad of [{asOfDate:w.end},{settledThrough:'2026-12-21'},{settledThrough:null},{window:{start:'2026-02-30',end:'2026-03-01'}}])assert.throws(()=>validate(bad.window??w,bad.asOfDate??base.asOfDate,Object.hasOwn(bad,'settledThrough')?bad.settledThrough:base.settledThrough),/verified settlement/)
 let calls=0;await assert.rejects(collectCarvistaGoogle({ga4Only:true,ga4End:w.end,ga4DetailsStart:w.start,dailyAdObservation:true,asOfDate:null,ga4SettledThrough:w.end,fetcher:async()=>{calls++}}),/verified settlement/);assert.equal(calls,0)
})
test('no new real request without existing authorization, collector emits unknown rows',async()=>{
 let calls=0;const r=await collectCarvistaGoogle({ga4Only:true,ga4End:w.end,ga4DetailsStart:w.start,dailyAdObservation:true,asOfDate:base.asOfDate,ga4SettledThrough:w.end,fetcher:async()=>{calls++}})
 assert.equal(calls,0);assert.equal(r.details.dailyGa4AdObservation.status,'hold-missing-or-unreconciled-daily-rows');assert.equal(r.details.dailyGa4AdObservation.days[0].ga4.programs[0].adPageViews,null);assert.equal(r.health.status,'hold')
})

test('daily clean-measurement input requires positively confirmed quality flags',async()=>{
 const clean={timezone:'Asia/Tokyo',thresholded:false,dataLossFromOtherRow:false,samplingMetadataPresent:false}
 for(const quality of [{...clean,thresholded:null},{...clean,dataLossFromOtherRow:null},{...clean,thresholded:undefined},{...clean,dataLossFromOtherRow:undefined},{...clean,thresholded:true},{...clean,dataLossFromOtherRow:true}]){
  const r=await collect({...base,run:async(_w,_d,m)=>report(m[0],undefined,{quality})})
  assert.equal(r.status,'hold-missing-or-unreconciled-daily-rows')
  assert(r.days.every(d=>d.ga4.programs.every(g=>g.adPageViews===null&&g.dwellEvents===null&&g.clickEvents===null)))
 }
})
