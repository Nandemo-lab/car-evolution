import { approvedCarnextPartner, approvedCarnextSlots } from './carnext-attribution-scope.js'
// Same-source GA4 aggregate only: a viewport-dwell event is not an A8 impression.
// Clicks may occur before the dwell threshold or be repeated; never label their
// quotient a view-through CTR. No visitor IDs or advertiser URLs are accepted.
const date = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
const count = n => n==null || Number.isSafeInteger(n) && n>=0
function object(value,keys) {
  if (!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).some(k=>!keys.includes(k))) throw Error('Invalid managed visibility fields')
}
const sum = (rows,key) => rows.some(r=>r[key]==null) ? null : rows.reduce((a,r)=>a+r[key],0)
const metrics = rows => {
  const views=sum(rows,'views'), clicks=sum(rows,'clicks')
  return {views,clicks,clickEventsPerDwellEvent:views>0&&clicks!=null?clicks/views:null}
}
export function summarizeManagedVisibility(input, period) {
  return summarizeVisibility(input,period,false)
}
export function summarizeLegacyVisibility(input, period) {
  return summarizeVisibility(input,period,true)
}
function summarizeVisibility(input, period, legacy) {
  if (input==null) return null
  object(input,['start','end','timezone','eventLiveOn','settledThrough','complete','rows','decisionContextLiveOn'])
  if (input.timezone!=='Asia/Tokyo' || ![input.start,input.end,input.eventLiveOn,input.settledThrough].every(date) ||
      !input.start.startsWith(period+'-') || !input.end.startsWith(period+'-') || input.start>input.end ||
      typeof input.complete!=='boolean' || !Array.isArray(input.rows)) throw Error('Invalid managed visibility window')
  const segmented=input.decisionContextLiveOn!=null
  if(segmented&&(!date(input.decisionContextLiveOn)||input.decisionContextLiveOn<input.eventLiveOn))throw Error('Invalid decision context live date')
  const seen=new Set()
  for(const row of input.rows) {
    object(row,['partner','pagePath','slot','device','views','clicks','decisionContext'])
    if (!/^[a-z0-9_-]{1,40}$/.test(row.partner??'') || !/^\/[a-z0-9/-]+\.html$/.test(row.pagePath??'') ||
        (legacy ? row.partner!==approvedCarnextPartner || !Object.hasOwn(approvedCarnextSlots,row.pagePath) || approvedCarnextSlots[row.pagePath]!==row.slot : row.slot!=='guide-decision') || !['mobile','desktop','tablet','unknown'].includes(row.device) ||
        !count(row.views) || !count(row.clicks) ||
        (segmented?!['recent_tool','no_recorded_tool','unavailable'].includes(row.decisionContext):row.decisionContext!=null)) throw Error('Invalid managed visibility row')
    const key=[row.partner,row.pagePath,row.slot,row.device,...(segmented?[row.decisionContext]:[])].join('|')
    if(seen.has(key)) throw Error('Duplicate managed visibility row')
    seen.add(key)
  }
  const window={start:input.start,end:input.end,timezone:input.timezone}
  const caveat='GA4 '+(legacy?'legacy-link':'managed-link')+' dwell event (50% viewport, 1s, foreground), not A8 impression or view-through CTR; clicks can precede dwell, small counts are not causal evidence.'
  if(!input.complete || input.start<=input.eventLiveOn || input.settledThrough<input.end) {
    return {window,ready:false,reason:!input.complete?'incomplete-export':input.start<=input.eventLiveOn?'window-includes-pre-instrumentation-days':'unsettled-source',views:null,clicks:null,clickEventsPerDwellEvent:null,byPartner:null,byPage:null,bySlot:null,byDevice:null,byDecisionContext:null,byPartnerPageSlotDevice:null,caveat}
  }
  const by=key=>Object.fromEntries([...new Set(input.rows.map(r=>r[key]))].sort().map(v=>[v,metrics(input.rows.filter(r=>r[key]===v))]))
  // Keep the joint dimensions, not just their marginal totals. A mobile
  // click on one article must never be attributed to another article or
  // advertiser. Collapse tool-use segments only over identical placements.
  const groups=new Map()
  for(const row of input.rows) {
    const key=[row.partner,row.pagePath,row.slot,row.device].join('|')
    if(!groups.has(key)) groups.set(key,[])
    groups.get(key).push(row)
  }
  const byPartnerPageSlotDevice=[...groups.entries()].sort(([a],[b])=>a.localeCompare(b,'en')).map(([,rows])=>{
    const {partner,pagePath,slot,device}=rows[0]
    return {partner,pagePath,slot,device,...metrics(rows)}
  })
  return {window,ready:true,...metrics(input.rows),byPartner:by('partner'),byPage:by('pagePath'),bySlot:by('slot'),byDevice:by('device'),
    byPartnerPageSlotDevice,byDecisionContext:segmented&&input.start>input.decisionContextLiveOn?by('decisionContext'):null,
    decisionContextCaveat:'Same-tab recorded decision event in the previous 30 minutes, not unique users, attribution or causal effect. Unavailable is not no recorded use.',caveat}
}
