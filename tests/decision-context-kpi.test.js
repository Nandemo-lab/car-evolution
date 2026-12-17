import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarizeManagedVisibility,summarizeLegacyVisibility} from '../src/managed-visibility-kpi.js'
const base={start:'2026-12-19',end:'2026-12-24',timezone:'Asia/Tokyo',eventLiveOn:'2026-12-17',settledThrough:'2026-12-25',complete:true}
const row={partner:'a8_test',pagePath:'/test.html',slot:'guide-decision',device:'mobile',views:10,clicks:1}
test('segment only same complete and settled window after context launch; distinguish unavailable',()=>{
 const rows=[{...row,decisionContext:'recent_tool'},{...row,decisionContext:'no_recorded_tool',views:20,clicks:2},{...row,decisionContext:'unavailable',views:2,clicks:null}]
 const input={...base,decisionContextLiveOn:'2026-12-18',rows}
 const summary=summarizeManagedVisibility(input,'2026-12')
 assert.equal(summary.views,32);assert.equal(summary.clicks,null)
 assert.equal(summary.byDecisionContext.recent_tool.clickEventsPerDwellEvent,.1)
 assert.equal(summary.byDecisionContext.no_recorded_tool.clicks,2)
 assert.equal(summary.byDecisionContext.unavailable.clicks,null)
 assert.equal(summarizeManagedVisibility({...input,start:'2026-12-18'},'2026-12').byDecisionContext,null)
 assert.equal(summarizeManagedVisibility({...input,complete:false},'2026-12').byDecisionContext,null)
 assert.equal(summarizeManagedVisibility({...base,rows:[row]},'2026-12').byDecisionContext,null)
 assert.throws(()=>summarizeManagedVisibility({...input,rows:[row]},'2026-12'),/Invalid/)
 assert.throws(()=>summarizeManagedVisibility({...input,rows:[...rows,rows[0]]},'2026-12'),/Duplicate/)
 assert.throws(()=>summarizeManagedVisibility({...input,decisionContextLiveOn:'not-a-date'},'2026-12'),/Invalid/)
 assert.throws(()=>summarizeManagedVisibility({...base,rows},'2026-12'),/Invalid/)
})
