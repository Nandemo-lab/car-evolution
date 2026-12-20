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

// Independent hypothetical funnel. Base content PV exclude the incremental
// destination PV from these modeled transitions, preventing double counting.
// Rates are NOT measured GA4 visibility, A8 material impressions or CTR.
export function planAffiliateFunnel(input) {
  checkKeys(input,['site','targetNetYen','scenarios'])
  if(input.site!=='carvista.jp')throw Error('Invalid CarVista scope')
  const target=integer(input.targetNetYen,'target net yen',1,1000000000)
  if(!Array.isArray(input.scenarios)||!input.scenarios.length||input.scenarios.length>30)throw Error('Invalid scenarios')
  const seen=new Set(), B=10000n
  const rows=input.scenarios.map(row=>{
    checkKeys(row,['id','partner','rewardYen','rewardAsOf','operatingCostYen','directAdPageBp','eligibleEntryBp','toAdPageBp','visibleAdPageBp','clickPerVisibleBp','confirmedPerClickBp'])
    // Reuse existing strict identity, reward/date, cost and confirmation checks.
    const core=planAffiliateProfit({site:input.site,targetNetYen:target,operatingCostYen:row.operatingCostYen,scenarios:[{
      id:row.id,partner:row.partner,rewardYen:row.rewardYen,rewardAsOf:row.rewardAsOf,clicksPerPageViewBp:10000,confirmedPerClickBp:row.confirmedPerClickBp
    }]}).rows[0]
    if(seen.has(row.id))throw Error('Duplicate scenario identity')
    seen.add(row.id)
    const direct=BigInt(integer(row.directAdPageBp,'direct ad-page share bp',0,10000))
    const entry=BigInt(integer(row.eligibleEntryBp,'eligible entry share bp',0,10000))
    const transition=BigInt(integer(row.toAdPageBp,'entry to approved ad-page bp',0,10000))
    const visible=BigInt(integer(row.visibleAdPageBp,'ad-page visibility bp',1,10000))
    const click=BigInt(integer(row.clickPerVisibleBp,'click per visible ad-page bp',1,10000))
    if(direct+entry>B)throw Error('Direct ad pages and eligible entry pages must be disjoint')
    const adPageNumerator=direct*B+entry*transition
    if(adPageNumerator===0n)throw Error('No modeled ad-page opportunity')
    const clicks=core.requiredClicks==null?null:BigInt(core.requiredClicks)
    const needVisible=clicks==null?null:ceilDiv(clicks*B,click)
    const needAdPage=needVisible==null?null:ceilDiv(needVisible*B,visible)
    const needBase=needAdPage==null?null:ceilDiv(needAdPage*B*B,adPageNumerator)
    const extra=needBase==null?null:ceilDiv(needBase*entry*transition,B*B)
    return {...row,requiredGrossYen:core.requiredGrossYen,requiredConfirmed:core.requiredConfirmed,requiredClicks:core.requiredClicks,
      requiredVisibleAdPageViews:needVisible==null?null:safe(needVisible),
      requiredAdPageViews:needAdPage==null?null:safe(needAdPage),
      requiredBasePageViews:needBase==null?null:safe(needBase),
      incrementalAdPageViews:extra==null?null:safe(extra),
      requiredModeledTotalPageViews:needBase==null?null:safe(needBase+extra)}
  })
  return {site:input.site,kind:'hypothetical-funnel-not-measured',targetNetYen:target,rows,outboundRequests:0,
    caveat:'Base PV exclude modeled additional destination PV; direct ad-page PV and eligible source PV are disjoint. One route/qualifying view/click per modeled opportunity; additional destination PV are included once in modeled total. All rates and costs are assumptions, not GA4 event/PV, A8 impressions or click cohorts. Single partner per row, reward validity, settlement lag, reversals, taxes and other business costs require verification. Unknown operating cost returns null for all required volume.'}
}
