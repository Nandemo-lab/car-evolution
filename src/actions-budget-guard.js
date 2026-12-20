// Offline advisory gate only. Never dispatches, cancels, or changes billing.
// Money uses thousandths of a US dollar (mUSD); all runner minutes are integer.
const safeInt=(n)=>Number.isSafeInteger(n)&&n>=0
const validDate=(d)=>typeof d==='string'&&Number.isFinite(Date.parse(d))&&d.endsWith('Z')
const validJob=(j)=>j&&typeof j.name==='string'&&j.name.length>0&&safeInt(j.count)&&j.count>0&&safeInt(j.timeoutMinutes)&&j.timeoutMinutes>0
const sumMinutes=(rows)=>rows.reduce((n,r)=>n+r.count*r.timeoutMinutes,0)
export function assessActionsBudget({snapshot,now,reservedJobs,plannedJobs,sharedBufferMills,rateMillsPerMinute=6,maxAgeMinutes=120}={}){
  const reasons=[]
  if(!snapshot||snapshot.source!=='official-billing-display'||!safeInt(snapshot.includedMills)||!safeInt(snapshot.usedMills)||!safeInt(snapshot.billableMills)||!validDate(snapshot.observedAt)||!validDate(now)||!validDate(snapshot.resetAt))return {status:'hold',reasons:['unverified-billing-snapshot']}
  if(!Array.isArray(reservedJobs)||!reservedJobs.length||!reservedJobs.every(validJob)||!Array.isArray(plannedJobs)||!plannedJobs.every(validJob)||!safeInt(sharedBufferMills)||sharedBufferMills===0||!safeInt(rateMillsPerMinute)||rateMillsPerMinute===0||!safeInt(maxAgeMinutes)||maxAgeMinutes===0)return {status:'hold',reasons:['unverified-job-or-buffer-estimate']}
  const measured=Date.parse(snapshot.observedAt),time=Date.parse(now),reset=Date.parse(snapshot.resetAt)
  if(measured>time||time-measured>maxAgeMinutes*60000||reset<=time||reset<=measured)reasons.push('stale-or-cross-cycle-snapshot')
  if(snapshot.billableMills!==0)reasons.push('billable-charge-not-zero')
  const reservedMinutes=sumMinutes(reservedJobs),plannedMinutes=sumMinutes(plannedJobs)
  const reservedMills=reservedMinutes*rateMillsPerMinute,plannedMills=plannedMinutes*rateMillsPerMinute
  if(![reservedMinutes,plannedMinutes,reservedMills,plannedMills].every(safeInt))return {status:'hold',reasons:['invalid-estimate']}
  const remainingMills=snapshot.includedMills-snapshot.usedMills
  const beforePlanned=remainingMills-reservedMills-sharedBufferMills
  const afterPlanned=beforePlanned-plannedMills
  if(afterPlanned<=0)reasons.push('reserve-or-free-limit-at-risk')
  // Unknown concurrent shared consumption means a passing budget is advisory,
  // not release approval or a billing cap. The owner must check immediately
  // before dispatch and retain all existing QA/protected-environment gates.
  return {status:reasons.length?'hold':'within-planning-estimate',reasons,remainingMills,reservedMinutes,reservedMills,sharedBufferMills,plannedMinutes,plannedMills,availableAfterReserveMills:beforePlanned,availableAfterPlanMills:afterPlanned,rateMillsPerMinute,dispatchPerformed:false,publicationAuthorized:false,sharedUsageMayChange:true}
}
