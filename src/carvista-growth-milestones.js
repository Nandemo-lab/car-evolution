// Business milestones are measured separately from hypothetical scenarios.
// 28-day dashboards are useful pace signals, not completed calendar-month results.
const scope = 'carvista.jp'
const safeCount = n => Number.isSafeInteger(n) && n >= 0
const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
const monthBounds = month => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month??'')) throw Error('Invalid calendar month')
  const start = month+'-01'
  if(!day(start)) throw Error('Invalid calendar month')
  const d=new Date(start+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);d.setUTCDate(0)
  return {start,end:d.toISOString().slice(0,10)}
}
const usable = (r,source,w,field,timezone) =>
  r?.site===scope && r.source===source && r.status==='retrieved' && r.complete===true &&
  r.window?.start===w.start && r.window?.end===w.end && r.timezone===timezone && safeCount(r[field])

export function summarizeCarvistaGrowthMilestones(input) {
  if(input?.site!==scope) throw Error('CarVista scope required')
  const month=monthBounds(input.month)
  if(!day(input.asOf)) throw Error('Require observed/as-of date')
  const monthEnded=input.asOf>month.end
  const traffic=monthEnded&&usable(input.monthlyTraffic,'GA4',month,'pageViews','Asia/Tokyo') ? input.monthlyTraffic.pageViews : null
  const gross=monthEnded&&usable(input.monthlyConfirmed,'A8',month,'confirmedYen','Asia/Tokyo') ? input.monthlyConfirmed.confirmedYen : null
  const cost=monthEnded&&usable(input.monthlyCosts,'verified-expense-ledger',month,'costYen','Asia/Tokyo') ? input.monthlyCosts.costYen : null
  const net=gross!==null&&cost!==null?gross-cost:null
  const first=input.lifetimeAffiliate
  const firstValid=first?.site===scope && first.source==='A8' && first.status==='retrieved' && first.complete===true &&
    day(first.coverageStart) && day(first.coverageEnd) && first.coverageStart<=first.coverageEnd && first.coverageEnd<=input.asOf &&
    first.coversAllActivity===true && safeCount(first.generatedCount) && safeCount(first.confirmedCount)
  const firstGenerated=firstValid?first.generatedCount:null
  const firstConfirmed=firstValid?first.confirmedCount:null
  const t=input.trailingTraffic
  const span=day(t?.window?.start)&&day(t?.window?.end)?(Date.parse(t.window.end)-Date.parse(t.window.start))/86400000+1:null
  const trailing=t?.site===scope&&t.source==='GA4'&&t.status==='retrieved'&&safeCount(t.pageViews)&&span===28&&t.window.end<=input.asOf
    ? {window:t.window,pageViews:t.pageViews,provisional:t.complete!==true,calendarMonthEquivalent:false,
      progressTo5000:t.pageViews/5000,progressTo10000:t.pageViews/10000}:null
  const milestone=(id,target,actual)=>({id,target,actual,status:actual===null?'unverified':actual>=target?'achieved':'not-yet-achieved'})
  return {site:scope,month,asOf:input.asOf,calendarMonthEnded:monthEnded,source:'provided aggregate records, not authenticated by calculator',trailing28DayTraffic:trailing,
    actual:{calendarMonthPv:traffic,confirmedA8Yen:gross,verifiedOperatingCostYen:cost,affiliateNetYen:net,
      lifetimeGeneratedCount:firstGenerated,lifetimeConfirmedCount:firstConfirmed},
    milestones:[milestone('first-actual-generated',1,firstGenerated),milestone('5000-calendar-month-pv',5000,traffic),
      milestone('10000-calendar-month-pv',10000,traffic),milestone('10000-monthly-affiliate-net-yen',10000,net),
      milestone('30000-monthly-affiliate-net-yen',30000,net)],
    firstConfirmedSeparate:milestone('first-confirmed',1,firstConfirmed),
    caveat:'Calendar-month GA4 and A8 must be for the same CarVista-only complete JST month; actual net subtracts verified same-month expenses. Affiliate net excludes unverified AdSense/other revenue, not a total business-profit claim. 28-day PV progress is not monthly attainment. Unknown is null, not zero. A8 and GA4 event counts are not joined into a cohort.'}
}
