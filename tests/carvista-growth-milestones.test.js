import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeCarvistaGrowthMilestones as summary} from '../src/carvista-growth-milestones.js'
const m={start:'2026-12-01',end:'2026-12-31'}
const base={site:'carvista.jp',month:'2026-12',asOf:'2027-01-02'}
const row=(source,field,n,window=m)=>({site:base.site,source,status:'retrieved',complete:true,timezone:'Asia/Tokyo',window,[field]:n})
test('current provisional 28-day PV does not claim calendar-month or revenue attainment',()=>{
 const r=summary({...base,asOf:'2026-12-20',trailingTraffic:{...row('GA4','pageViews',1897,{start:'2026-11-22',end:'2026-12-19'}),complete:false}})
 assert.equal(r.trailing28DayTraffic.pageViews,1897)
 assert.equal(r.trailing28DayTraffic.progressTo10000,0.1897)
 assert.equal(r.calendarMonthEnded,false);assert.equal(r.actual.calendarMonthPv,null);assert.equal(r.actual.affiliateNetYen,null)
 assert(r.milestones.every(x=>x.status==='unverified'))
})
test('complete same-month traffic and revenue plus costs evaluate independently',()=>{
 const r=summary({...base,monthlyTraffic:row('GA4','pageViews',10000),monthlyConfirmed:row('A8','confirmedYen',30500),monthlyCosts:row('verified-expense-ledger','costYen',500)})
 assert.equal(r.actual.affiliateNetYen,30000);assert.equal(r.milestones[0].status,'unverified')
 assert(r.milestones.slice(1).every(x=>x.status==='achieved'))
})
test('missing cost is unknown, not zero; different period cannot substitute',()=>{
 let r=summary({...base,monthlyTraffic:row('GA4','pageViews',5000),monthlyConfirmed:row('A8','confirmedYen',30000)})
 assert.equal(r.actual.affiliateNetYen,null);assert.equal(r.milestones[1].status,'achieved');assert.equal(r.milestones[2].status,'not-yet-achieved')
 r=summary({...base,monthlyConfirmed:row('A8','confirmedYen',30000),monthlyCosts:row('verified-expense-ledger','costYen',0,{start:'2026-11-01',end:'2026-11-30'})})
 assert.equal(r.actual.affiliateNetYen,null)
})
test('A8 generated and confirmed milestones are separate; GA4 conversion counts cannot stand in',()=>{
 const a={site:'carvista.jp',source:'A8',status:'retrieved',complete:true,coverageStart:'2026-01-01',coverageEnd:'2026-12-20',coversAllActivity:true,generatedCount:1,confirmedCount:0}
 const r=summary({...base,lifetimeAffiliate:a})
 assert.equal(r.milestones[0].status,'achieved');assert.equal(r.firstConfirmedSeparate.status,'not-yet-achieved')
 assert.equal(summary({...base,lifetimeAffiliate:{...a,source:'GA4'}}).milestones[0].status,'unverified')
})
test('cross-site, incomplete, timezone mismatch and invalid calendar month rejected',()=>{
 const x=row('GA4','pageViews',10000)
 for(const p of [{site:'another.jp'},{complete:false},{timezone:'UTC'}])assert.equal(summary({...base,monthlyTraffic:{...x,...p}}).actual.calendarMonthPv,null)
 assert.throws(()=>summary({...base,month:'2026-13'}))
 assert.throws(()=>summary({...base,site:'not-carvista.jp'}))
})

test('ongoing month does not become complete just because a row claims completeness',()=>{
 const r=summary({...base,asOf:'2026-12-20',monthlyTraffic:row('GA4','pageViews',10000)})
 assert.equal(r.actual.calendarMonthPv,null)
})
