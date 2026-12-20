// One bounded, non-identifying same-tab event marker. This is not a visitor
// identifier, attribution of a conversion, a new cookie, or a stored quote.
const KEY='carvista.recent-decision-event.v1'
const MAX_AGE_MS=30*60*1000
const decisionEvents=new Set(['use_ownership_calculator','use_multi_vehicle_ownership','use_loan_comparison','use_lease_ownership_comparison','use_phev_cost_comparison'])
const affiliateEvents=new Set(['click_vehicle_valuation','click_used_car_search','click_auto_insurance_quote','click_vehicle_inspection_quote','view_managed_affiliate','view_legacy_affiliate'])
export function decisionContextForEvent(name,storage,now=Date.now()){
  if(!Number.isSafeInteger(now)||now<=0)return affiliateEvents.has(name)?'unavailable':null
  if(decisionEvents.has(name)){
    try{storage.setItem(KEY,String(now))}catch{/* blocked storage never affects a calculator */}
    return null
  }
  if(!affiliateEvents.has(name))return null
  try{
    const raw=storage.getItem(KEY)
    if(raw===null)return 'no_recorded_tool'
    if(!/^\d{1,16}$/.test(raw))return 'unavailable'
    const timestamp=Number(raw)
    if(!Number.isSafeInteger(timestamp)||timestamp>now||timestamp<=0)return 'unavailable'
    if(now-timestamp>=MAX_AGE_MS){storage.removeItem(KEY);return 'no_recorded_tool'}
    return 'recent_tool'
  }catch{return 'unavailable'}
}

