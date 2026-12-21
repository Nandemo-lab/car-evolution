// Offline measurement for explicitly versioned unlocked comparison snippet edits.
// GSC uses Pacific Time, not the GA4 property's Asia/Tokyo calendar.
export const SNIPPET_PATHS=Object.freeze(['/tanto-la600s-zenki-kouki.html','/freed-gen1-vs-gen2.html'])
export const SNIPPET_SCOPES=Object.freeze({'unlocked-tanto-freed-snippets-2':SNIPPET_PATHS,'unlocked-prius-30-50-snippet-1':Object.freeze(['/prius-30-vs-50.html'])})
const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
const pt=x=>{const d=new Date(x);if(typeof x!=='string'||!x.endsWith('Z')||!Number.isFinite(+d))throw Error('UTC release boundary required');const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const p=Object.fromEntries(f.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
const count=x=>Number.isSafeInteger(x)&&x>=0
const knownFixed=new Set(['c8c691e7fc47df0e4b6baa8b8884818553fa29d0','7f541b8054e04752da6924e9f15b6b2e7e9e6797'])
const only=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>keys.includes(k))
function period(rowMap,path,start,end,settledThrough){
 const expected=[];for(let d=start;d<=end;d=shift(d,1))expected.push(d)
 const rows=expected.map(d=>rowMap.get(d+'|'+path))
 const observed=rows.filter(Boolean).length
 const eligible=!!settledThrough&&settledThrough>=end&&observed===expected.length&&rows.every(r=>r.complete===true)
 if(!eligible)return {start,end,observedDays:observed,expectedDays:expected.length,complete:false,clicks:null,impressions:null,ctr:null,averagePosition:null}
 const clicks=rows.reduce((a,r)=>a+r.clicks,0),impressions=rows.reduce((a,r)=>a+r.impressions,0)
 if(!count(clicks)||!count(impressions))throw Error('Period totals outside safe integer range')
 const positionNumerator=rows.reduce((a,r)=>a+(r.impressions?r.position*r.impressions:0),0)
 if(!Number.isFinite(positionNumerator))throw Error('Invalid weighted position')
 return {start,end,observedDays:observed,expectedDays:expected.length,complete:true,clicks,impressions,ctr:impressions?clicks/impressions:null,averagePosition:impressions?positionNumerator/impressions:null}
}
export function summarizeSeoSnippetCohort(input){
 if(!only(input,['site','scopeId','searchType','timezone','definitionId','release','settledThrough','rows'])||input.site!=='https://carvista.jp/'||
    !Object.hasOwn(SNIPPET_SCOPES,input.scopeId)||input.searchType!=='web'||input.timezone!=='America/Los_Angeles'||typeof input.definitionId!=='string'||!/^[a-zA-Z0-9_.:-]{1,80}$/.test(input.definitionId)||!Array.isArray(input.rows))throw Error('Require exact site, scope, search type, timezone and report definition')
 const paths=SNIPPET_SCOPES[input.scopeId]
 const common={site:input.site,scopeId:input.scopeId,searchType:input.searchType,timezone:input.timezone,definitionId:input.definitionId,paths:[...paths],
 releaseReferenceAuthenticated:false,causalLiftDetermined:false,outboundRequests:0}
 if(input.release===null){
  if(input.rows.length||input.settledThrough!==null)throw Error('No measurements without actual snippet release reference')
  return {...common,status:'waiting-for-production-release',windows:[]}
 }
 const r=input.release
 if(!only(r,['sourceSha','runId','deployAttemptStartedAtUtc','firstVerifiedActiveAtUtc'])||typeof r.sourceSha!=='string'||! /^[a-f0-9]{40}$/.test(r.sourceSha)||knownFixed.has(r.sourceSha)||typeof r.runId!=='string'||! /^[1-9]\d{0,19}$/.test(r.runId))throw Error('Require the actual separate snippet release, not the fixed production candidate')
 const beforeDay=pt(r.deployAttemptStartedAtUtc),afterDay=pt(r.firstVerifiedActiveAtUtc)
 if(Date.parse(r.firstVerifiedActiveAtUtc)<Date.parse(r.deployAttemptStartedAtUtc))throw Error('Invalid release chronology')
 if(input.settledThrough!==null&&!day(input.settledThrough))throw Error('Invalid GSC settled date')
 const index=new Map()
 for(const row of input.rows){
  if(!only(row,['day','path','complete','clicks','impressions','position'])||!day(row.day)||!paths.includes(row.path)||
     typeof row.complete!=='boolean'||!count(row.clicks)||!count(row.impressions)||row.clicks>row.impressions||
     (row.impressions===0?row.position!==null:!(Number.isFinite(row.position)&&row.position>=1))||
     index.has(row.day+'|'+row.path))throw Error('Invalid, duplicate or out-of-scope GSC row')
  index.set(row.day+'|'+row.path,row)
 }
 const windows=[7,28].map(n=>({days:n,paths:paths.map(path=>{
  const pre=period(index,path,shift(beforeDay,-n),shift(beforeDay,-1),input.settledThrough)
  const post=period(index,path,shift(afterDay,1),shift(afterDay,n),input.settledThrough)
  const comparable=pre.complete&&post.complete
  const delta=Object.fromEntries(['clicks','impressions','ctr','averagePosition'].map(k=>[k,comparable&&pre[k]!==null&&post[k]!==null?post[k]-pre[k]:null]))
  return {path,before:pre,after:post,comparable,delta}
 })}))
 return {...common,release:{...r},excludedBoundaryDays:{from:beforeDay,through:afterDay},status:windows.every(w=>w.paths.every(p=>p.comparable))?'complete-periods':'hold-incomplete-periods',windows,
 note:'The exact release and settled daily export must be independently verified; missing GSC rows are unknown, not zeros. Equal full-day windows exclude deployment boundary. Deltas are descriptive, not causal effects or GA4/A8 attribution.'}
}
