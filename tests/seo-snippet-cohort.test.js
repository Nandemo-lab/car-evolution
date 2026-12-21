import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeSeoSnippetCohort as summary,SNIPPET_PATHS as paths} from '../src/seo-snippet-cohort.js'
const start={site:'https://carvista.jp/',scopeId:'unlocked-tanto-freed-snippets-2',searchType:'web',timezone:'America/Los_Angeles',definitionId:'gsc-url-prefix-web-page-day-v1',release:null,settledThrough:null,rows:[]}
const release={sourceSha:'a'.repeat(40),runId:'12345',deployAttemptStartedAtUtc:'2026-12-23T07:55:00Z',firstVerifiedActiveAtUtc:'2026-12-23T08:05:00Z'}
const makeRows=()=>{const rows=[];for(const day of ['15','16','17','18','19','20','21','24','25','26','27','28','29','30'])for(const path of paths)rows.push({day:'2026-12-'+day,path,complete:true,clicks:day<'22'?1:2,impressions:day<'22'?10:20,position:day<'22'?8:7});return rows}
test('no published snippet release, no invented measurement',()=>{const r=summary(start);assert.equal(r.status,'waiting-for-production-release');assert.equal(r.causalLiftDetermined,false);assert.deepEqual(r.windows,[])})
test('uses PT rather than JST and excludes both possible deployment days',()=>{const r=summary({...start,release,settledThrough:'2026-12-30',rows:makeRows()});assert.deepEqual(r.excludedBoundaryDays,{from:'2026-12-22',through:'2026-12-23'});const p=r.windows[0].paths[0];assert.equal(p.before.start,'2026-12-15');assert.equal(p.after.start,'2026-12-24');assert.equal(p.before.clicks,7);assert.equal(p.after.clicks,14);assert.equal(p.delta.ctr,0);assert.equal(p.delta.averagePosition,-1);assert.equal(r.status,'hold-incomplete-periods');assert.equal(r.windows[1].paths[0].delta.clicks,null)})
test('missing, incomplete or unsettled data remains null, not zero',()=>{const r=summary({...start,release,settledThrough:'2026-12-29',rows:makeRows().slice(1)});assert.equal(r.windows[0].paths[0].before.clicks,null);assert.equal(r.windows[0].paths[0].after.clicks,null)})
test('weighted average position (not mean of daily positions)',()=>{const rows=makeRows();rows[0].impressions=100;rows[0].position=20;const p=summary({...start,release,settledThrough:'2026-12-30',rows}).windows[0].paths[0];assert.equal(p.before.averagePosition,(100*20+60*8)/160)})
test('wrong report timezone, historical fixed SHA, duplicate or unrelated paths reject',()=>{assert.throws(()=>summary({...start,timezone:'Asia/Tokyo'}));assert.throws(()=>summary({...start,release:{...release,sourceSha:'7f541b8054e04752da6924e9f15b6b2e7e9e6797'}}));const rows=makeRows();assert.throws(()=>summary({...start,release,rows:[...rows,rows[0]]}));assert.throws(()=>summary({...start,release,rows:[{...rows[0],path:'/cars/n-box.html'}]}))})

test('PRIUS has an explicit separate cohort and does not change the previous two-page report',()=>{
 const prius='/prius-30-vs-50.html',input={...start,scopeId:'unlocked-prius-30-50-snippet-1'}
 assert.deepEqual(summary(input).paths,[prius]);assert.deepEqual(summary(start).paths,paths)
 const rows=makeRows().filter(r=>r.path===paths[0]).map(r=>({...r,path:prius}))
 const observed=summary({...input,release,settledThrough:'2026-12-30',rows})
 assert.equal(observed.windows[0].paths.length,1);assert.equal(observed.windows[0].paths[0].before.clicks,7);assert.equal(observed.windows[0].paths[0].after.clicks,14)
 assert.throws(()=>summary({...start,release,rows}));assert.throws(()=>summary({...input,release,rows:makeRows()}));assert.throws(()=>summary({...input,scopeId:'constructor'}));assert.throws(()=>summary({...input,release:{...release,sourceSha:'7f541b8054e04752da6924e9f15b6b2e7e9e6797'}}))
})
