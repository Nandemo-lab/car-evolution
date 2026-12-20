// Offline bridge from existing authenticated aggregate exports. No API calls,
// no ad rendering, no update of production, and no inferential zero filling.
import { CLEAN_OBSERVATION_PIN as pin } from './affiliate-clean-observation.js'
import { DAILY_AD_HOST,DAILY_AD_GA4_PROPERTY,DAILY_AD_DEFINITION } from './daily-ga4-ad-observation.js'
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x
const inc=x=>new Date(Date.parse(x+'T00:00:00Z')+86400000).toISOString().slice(0,10)
const count=n=>n===null||(Number.isSafeInteger(n)&&n>=0)
const check=(c,e)=>{if(!c)throw Error(e)}
const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_.-]{0,79}$/.test(x)
const metrics=['dailyImpressions','dailyClicks','dailyGeneratedYen','dailyConfirmedYen']
const totals=['totalImpressions','totalClicks','totalGeneratedYen','totalConfirmedYen']
const output=['reportedImpressions','reportedClicks','generatedYen','confirmedYen']
const partnerById=Object.fromEntries(pin.partnerIds.map(p=>[p.slice(3),p]))
function range(w,asOfDate){
 check(only(w,['start','end'])&&date(w.start)&&date(w.end)&&w.start<=w.end&&w.end<asOfDate,'Completed report dates required')
 const dates=[]
 for(let d=w.start;d<=w.end;d=inc(d)){check(dates.length<90,'Report exceeds 90 days');dates.push(d)}
 return dates
}
export function normalizeA8DailyReport(a8,asOfDate){
 check(date(asOfDate)&&only(a8,['site','timezone','scopeId','definitionId','settledThrough','requestedWindow','programs'])&&
   a8.site==='carvista.jp'&&a8.timezone==='Asia/Tokyo'&&a8.scopeId===pin.scopeId&&id(a8.definitionId)&&Array.isArray(a8.programs)&&
   (a8.settledThrough===null||(date(a8.settledThrough)&&a8.settledThrough<asOfDate)),'Exact program report site/timezone/scope required')
 const dates=range(a8.requestedWindow,asOfDate),src=new Map()
 for(const p of a8.programs){
  check(only(p,['id',...metrics,...totals])&&Object.hasOwn(partnerById,p.id)&&!src.has(p.id),'Unexpected or duplicate A8 program')
  const arrays=metrics.map((key,i)=>{
   // Prior exposure exports have no reward arrays. Explicit null for unknown.
   const arr=p[key]??dates.map(()=>null)
   check(Array.isArray(arr)&&arr.length===dates.length&&arr.every(count),'Invalid A8 daily numeric series')
   const total=p[totals[i]]??null
   check(count(total),'Invalid A8 provider total')
   const present=arr.filter(n=>n!==null),sum=present.reduce((n,x)=>n+x,0)
   check(Number.isSafeInteger(sum)&&!(total!==null&&(sum>total||(present.length===arr.length&&sum!==total))),'A8 reported total does not reconcile')
   return arr
  })
  src.set(p.id,arrays)
 }
 return dates.map((day,i)=>{
   const programs=pin.partnerIds.map(partner=>{const a=src.get(partner.slice(3));return {partner,...Object.fromEntries(output.map((key,k)=>[key,a?.[k][i]??null]))}})
   return {day,a8:{definitionId:a8.definitionId,settledThrough:a8.settledThrough,complete:a8.settledThrough!==null&&day<=a8.settledThrough&&programs.every(p=>output.every(k=>p[k]!==null)),programs}}
 })
}
// Inputs are private aggregate reports, keyed by an exact complete JST day.
// Daily scope attestation is independent, never derived from a provider count.
export function mergeObservationInput(input){
 check(only(input,['observation','ga4Daily','a8Daily','dailyScope'])&&input.observation&&date(input.observation.asOfDate)&&
   input.observation.site==='carvista.jp'&&input.observation.timezone==='Asia/Tokyo'&&input.observation.scopeId===pin.scopeId&&
   Array.isArray(input.observation.days)&&input.observation.days.length===0&&Array.isArray(input.dailyScope),'Use an empty exact observation template and independent daily scope records')
 const asOf=input.observation.asOfDate
 const gaMap=new Map(),a8Map=new Map()
 if(input.ga4Daily!==null){
   const g=input.ga4Daily
   check(g.site===DAILY_AD_HOST&&g.ga4Property===DAILY_AD_GA4_PROPERTY&&g.scopeId===pin.scopeId&&g.timezone==='Asia/Tokyo'&&Array.isArray(g.days),'Canonical CarVista GA4 site, property and daily scope required')
   for(const r of g.days){check(date(r.day)&&r.day<asOf&&!gaMap.has(r.day)&&r.ga4&&r.ga4.definitionId===DAILY_AD_DEFINITION,'Duplicate, invalid or legacy non-canonical GA4 daily row');gaMap.set(r.day,r.ga4)}
 }
 if(input.a8Daily!==null)for(const r of normalizeA8DailyReport(input.a8Daily,asOf))a8Map.set(r.day,r.a8)
 const seen=new Set(), compatible=new Set()
 const days=input.dailyScope.map(r=>{
  check(only(r,['day','productionSha','scopeId','guard'])&&date(r.day)&&r.day<asOf&&!seen.has(r.day)&&typeof r.productionSha==='string'&&/^[a-f0-9]{40}$/.test(r.productionSha)&&id(r.scopeId),'Independent exact daily production attestation required')
  check(only(r.guard,['state','evidenceId'])&&['verified-zero','unsafe-or-contaminated','unknown'].includes(r.guard.state)&&
   (r.guard.state==='unknown'?r.guard.evidenceId===null:id(r.guard.evidenceId)),'Guard audit evidence required')
  seen.add(r.day)
  // Provider exports from a different slot scope must never be joined.
  const knownScope=r.scopeId===pin.scopeId
  if(knownScope)compatible.add(r.day)
  return {...r,ga4:knownScope?gaMap.get(r.day)??null:null,a8:knownScope?a8Map.get(r.day)??null:null}
 }).sort((a,b)=>a.day.localeCompare(b.day))
 return {observation:{...input.observation,days},joinCoverage:{attestedDays:days.length,ga4Days:gaMap.size,a8Days:a8Map.size,
  ga4WithoutAttestation:[...gaMap.keys()].filter(d=>!seen.has(d)).length,a8WithoutAttestation:[...a8Map.keys()].filter(d=>!seen.has(d)).length,
  ga4WithDifferentScope:[...gaMap.keys()].filter(d=>seen.has(d)&&!compatible.has(d)).length,a8WithDifferentScope:[...a8Map.keys()].filter(d=>seen.has(d)&&!compatible.has(d)).length,
  ga4JoinedDays:[...gaMap.keys()].filter(d=>compatible.has(d)).length,a8JoinedDays:[...a8Map.keys()].filter(d=>compatible.has(d)).length},
  note:'Private aggregate bridge only. A8 daily generated and confirmed values use provider reporting dates, not matched click cohorts. Independently verify provider definitions and daily production/guard evidence. No absent metric or day is represented as zero.',outboundRequests:0}
}
