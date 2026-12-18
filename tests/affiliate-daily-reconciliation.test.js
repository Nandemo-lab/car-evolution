import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {summarizeDailyA8Exposure} from '../src/affiliate-daily-reconciliation.js'
const e=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-daily-exposure-evidence-20261219.json',import.meta.url),'utf8'))
test('real daily rows reconcile to report and identify historical exposure without inventing post-release results',()=>{
 const r=summarizeDailyA8Exposure(e)
 assert.equal(r.reportTotals.total,14883)
 assert.equal(r.comparisonStatus,'no-settled-full-post-release-days')
 assert.equal(r.firstPostReleaseDay,'2026-12-19')
 const [c,g,i]=r.programs
 assert.equal(c.throughHistoricalCutoff.impressions.total,14080)
 assert.deepEqual(c.topTwoReportedDays.map(x=>[x.day,x.impressions]),[['2026-12-14',5586],['2026-12-08',3957]])
 assert.equal(c.topTwoShareOfReportedImpressions,9543/14882)
 assert.equal(g.firstPositiveReportedDay,'2026-12-17')
 assert.equal(i.firstPositiveReportedDay,null)
 assert.equal(i.reportedImpressions,0)
 assert.equal(g.postReleaseSettled.impressions.total,null)
 assert.equal(r.externalAdRequests,0)
})
test('missing row and missing report total stay unknown; no manufactured zero or share',()=>{
 const x=structuredClone(e)
 x.a8.programs[1].dailyImpressions[0]=null
 x.a8.programs[1].totalImpressions=null
 const r=summarizeDailyA8Exposure(x)
 assert.equal(r.programs[1].dailyCoverage.impressions.total,null)
 assert.equal(r.programs[1].dailyCoverage.impressions.observedSubtotal,1)
 assert.equal(r.reportTotals.total,null)
 assert.equal(r.programs[0].shareOfReportedImpressions,null)
})
test('reject impossible dates, duplicate programs and total mismatch',()=>{
 for(const mutate of [
   x=>x.a8.requestedWindow.start='2026-12-32',
   x=>x.a8.programs[1].id=x.a8.programs[0].id,
   x=>x.a8.programs[0].totalImpressions=1
 ]){
  const x=structuredClone(e); mutate(x); assert.throws(()=>summarizeDailyA8Exposure(x))
 }
})
test('post-release comparison ignores release day, unsettled or missing days, and denominator zero',()=>{
 const x=structuredClone(e)
 x.a8.requestedWindow.end='2026-12-20'
 x.a8.settledThrough='2026-12-19'
 for(const p of x.a8.programs){
   p.dailyImpressions.push(1,99);p.dailyClicks.push(0,1)
   p.totalImpressions+=100;p.totalClicks+=1
 }
 x.a8.programs[1].dailyImpressions[18]=null;x.a8.programs[1].totalImpressions=null
 x.a8.programs[2].dailyImpressions[18]=0;x.a8.programs[2].totalImpressions-=1
 const r=summarizeDailyA8Exposure(x)
 assert.deepEqual(r.fullSettledDays,['2026-12-19'])
 assert.equal(r.programs[0].postReleaseSettled.impressions.total,1)
 assert.equal(r.programs[1].postReleaseSettled.impressions.total,null)
 assert.equal(r.programs[2].postReleaseSettled.ctr,null)
})
