import test from 'node:test'
import assert from 'node:assert/strict'
import {CLEAN_OBSERVATION_PIN as p,summarizeAffiliateCleanObservation} from '../src/affiliate-clean-observation.js'
import {mergeObservationInput as merge,normalizeA8DailyReport as normalize} from '../src/affiliate-observation-merge.js'
import {DAILY_AD_DEFINITION} from '../src/daily-ga4-ad-observation.js'
const observation=()=>({site:'carvista.jp',timezone:'Asia/Tokyo',asOfDate:'2026-12-28',mitigationDay:p.mitigationDay,qaRunId:p.qaRunId,sourceSha:p.sourceSha,productionSha:p.productionSha,scopeId:p.scopeId,days:[]})
const a8=()=>({site:'carvista.jp',timezone:'Asia/Tokyo',scopeId:p.scopeId,definitionId:'a8-fixture-report-date',settledThrough:'2026-12-22',requestedWindow:{start:'2026-12-21',end:'2026-12-22'},programs:p.partnerIds.map(partner=>({id:partner.slice(3),dailyImpressions:[6,0],dailyClicks:[0,0],dailyGeneratedYen:[0,0],dailyConfirmedYen:[0,0],totalImpressions:6,totalClicks:0,totalGeneratedYen:0,totalConfirmedYen:0}))})
const day=(d,scopeId=p.scopeId)=>({day:d,productionSha:p.productionSha,scopeId,guard:{state:'unknown',evidenceId:null}})
const ga=()=>({site:'carvista.jp',ga4Property:'549213202',scopeId:p.scopeId,timezone:'Asia/Tokyo',days:[{day:'2026-12-21',ga4:{definitionId:DAILY_AD_DEFINITION,settledThrough:'2026-12-22',complete:true,programs:p.partnerIds.map(partner=>({partner,adPageViews:10,dwellEvents:2,clickEvents:0}))}}]})
test('complete settled explicit zeroes are retained',()=>{const rows=normalize(a8(),'2026-12-28');assert.equal(rows[0].a8.complete,true);assert.equal(rows[1].a8.programs[0].reportedImpressions,0);assert.equal(rows[0].a8.programs[0].confirmedYen,0)})
test('historical exposure-only reports cannot invent daily revenue',()=>{const x=a8();for(const p of x.programs){delete p.dailyGeneratedYen;delete p.dailyConfirmedYen;delete p.totalGeneratedYen;delete p.totalConfirmedYen}const r=normalize(x,'2026-12-28');assert.equal(r[0].a8.complete,false);assert.equal(r[0].a8.programs[0].generatedYen,null);assert.equal(r[0].a8.programs[0].reportedClicks,0)})
test('unsettled and absent program rows remain incomplete',()=>{const x=a8();x.settledThrough=null;x.programs.pop();const r=normalize(x,'2026-12-28');assert.equal(r[0].a8.complete,false);assert.equal(r[0].a8.programs[2].reportedClicks,null)})
test('provider total mismatch and invalid rows fail closed',()=>{for(const f of [x=>x.programs[0].totalImpressions=2,x=>x.programs[1].dailyClicks=[0],x=>x.programs[0].dailyClicks=[-1,0],x=>x.programs.push(x.programs[0]),x=>x.timezone='UTC']){const x=a8();f(x);assert.throws(()=>normalize(x,'2026-12-28'))}})
test('merge never assumes daily production or guard; only attested days joined',()=>{const r=merge({observation:observation(),ga4Daily:ga(),a8Daily:a8(),dailyScope:[day('2026-12-21')]});assert.equal(r.joinCoverage.a8WithoutAttestation,1);assert.equal(r.observation.days.length,1);assert.equal(r.observation.days[0].guard.state,'unknown');assert.equal(r.observation.days[0].ga4.programs[0].dwellEvents,2);assert.equal(summarizeAffiliateCleanObservation(r.observation).normalizationDetermined,false)})
test('other slot scope and absent reports remain unavailable, no fabricated zero',()=>{const r=merge({observation:observation(),ga4Daily:ga(),a8Daily:a8(),dailyScope:[day('2026-12-21','other-scope'),day('2026-12-23')]});assert(r.observation.days.every(d=>d.ga4===null&&d.a8===null))})
test('duplicate or invalid attestation rejected',()=>{for(const d of [[day('2026-12-21'),day('2026-12-21')],[{...day('2026-12-21'),guard:{state:'verified-zero',evidenceId:null}}],[day('2026-12-28')]])assert.throws(()=>merge({observation:observation(),ga4Daily:null,a8Daily:null,dailyScope:d}))})
test('foreign or unidentified GA4 property or hostname and legacy non-host-filtered reports fail closed',()=>{
 for(const alter of [g=>g.site='other.example',g=>delete g.site,g=>g.ga4Property='1',g=>delete g.ga4Property,g=>g.days[0].ga4.definitionId='ga4-64-path-partner-date-v1']){
  const g=ga();alter(g);assert.throws(()=>merge({observation:observation(),ga4Daily:g,a8Daily:null,dailyScope:[day('2026-12-21')]}),/GA4/)
 }
})
test('coverage distinguishes no attestation, incompatible scope and actually joined days',()=>{
 const r=merge({observation:observation(),ga4Daily:ga(),a8Daily:a8(),dailyScope:[day('2026-12-21','other-scope')]})
 assert.equal(r.joinCoverage.ga4WithoutAttestation,0);assert.equal(r.joinCoverage.a8WithoutAttestation,1)
 assert.equal(r.joinCoverage.ga4WithDifferentScope,1);assert.equal(r.joinCoverage.a8WithDifferentScope,1)
 assert.equal(r.joinCoverage.ga4JoinedDays,0);assert.equal(r.joinCoverage.a8JoinedDays,0)
})
