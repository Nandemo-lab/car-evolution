// Offline planning only. No network, real clicks, or inferred conversion rates.
// All rates are explicit assumptions in basis points (100 bp = 1%).
const integer = (value, field, min, max) => {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw Error('Invalid '+field)
  return value
}
const checkKeys = (value, keys) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(k => !keys.includes(k))) throw Error('Unexpected scenario fields')
}
const ceilDiv = (a,b) => (a+b-1n)/b
const safe = n => {
  if(n>BigInt(Number.MAX_SAFE_INTEGER)) throw Error('Scenario exceeds safe integer range')
  return Number(n)
}
export function planAffiliateProfit(input) {
  checkKeys(input,['site','targetNetYen','operatingCostYen','scenarios'])
  if(input.site!=='carvista.jp') throw Error('Invalid CarVista scope')
  const target=integer(input.targetNetYen,'target net yen',1,1000000000)
  const cost=input.operatingCostYen==null ? null : integer(input.operatingCostYen,'assumed cost yen',0,1000000000)
  if(!Array.isArray(input.scenarios)||!input.scenarios.length||input.scenarios.length>30) throw Error('Invalid scenarios')
  const seen=new Set()
  const rows=input.scenarios.map(row=>{
    checkKeys(row,['id','partner','rewardYen','rewardAsOf','clicksPerPageViewBp','confirmedPerClickBp'])
    if(!/^[a-z0-9_-]{1,60}$/.test(row.id??'') || seen.has(row.id) || !/^[a-z0-9_-]{1,40}$/.test(row.partner??'')) throw Error('Invalid scenario identity')
    seen.add(row.id)
    const reward=integer(row.rewardYen,'reward yen',1,1000000000)
    const asOf=row.rewardAsOf
    if(typeof asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(asOf)||!Number.isFinite(Date.parse(asOf+'T00:00:00Z'))||new Date(asOf+'T00:00:00Z').toISOString().slice(0,10)!==asOf) throw Error('Invalid reward verification date')
    const clickBp=integer(row.clicksPerPageViewBp,'hypothetical click/PV bp',1,10000)
    const confirmedBp=integer(row.confirmedPerClickBp,'hypothetical confirmed/click bp',1,10000)
    const gross=cost==null?null:target+cost
    const confirmed=gross==null?null:ceilDiv(BigInt(gross),BigInt(reward))
    const clicks=confirmed==null?null:ceilDiv(confirmed*10000n,BigInt(confirmedBp))
    const pv=clicks==null?null:ceilDiv(clicks*10000n,BigInt(clickBp))
    return {...row,requiredGrossYen:gross,requiredConfirmed:confirmed==null?null:safe(confirmed),
      requiredClicks:clicks==null?null:safe(clicks),requiredPageViews:pv==null?null:safe(pv)}
  })
  return {site:input.site,kind:'hypothetical-scenario-not-measured',targetNetYen:target,
    assumedOperatingCostYen:cost,rows,caveat:'各行は単一案件の仮定。報酬条件・有効期限は別途確認。クリック/PVと確定件数/クリックは仮定でありA8表示CTRや期間成約率ではない。発生・確定の時差、複数案件、税・返品等は未反映。維持費未取得なら必要件数は未算出。',outboundRequests:0}
}
