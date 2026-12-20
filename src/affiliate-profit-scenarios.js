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

// Shared-site opportunity model: mutually exclusive allocation of each
// ad-page opportunity to at most one program. No double-counting site traffic.
// All rates and costs are assumptions, not reconciled GA4/A8 cohort data.
export function planMixedAffiliateFunnel(input) {
  checkKeys(input,['site','targetNetYen','totalPvBenchmarks','scenarios'])
  if(input.site!=='carvista.jp')throw Error('Invalid CarVista scope')
  const target=integer(input.targetNetYen,'target net yen',1,1000000000)
  const benchmarks=input.totalPvBenchmarks??[]
  if(!Array.isArray(benchmarks)||benchmarks.length>12||new Set(benchmarks).size!==benchmarks.length)throw Error('Invalid PV benchmarks')
  benchmarks.forEach(n=>integer(n,'benchmark total PV',0,1000000000))
  if(!Array.isArray(input.scenarios)||!input.scenarios.length||input.scenarios.length>12)throw Error('Invalid scenarios')
  const B=10000n, den=B**7n, seen=new Set()
  const bp=(x,label)=>BigInt(integer(x,label,0,10000))
  const decimal=(n,d)=>safe(n*100n/d)/100
  const rows=input.scenarios.map(row=>{
    checkKeys(row,['id','operatingCostYen','directAdPageBp','eligibleEntryBp','toAdPageBp','programs'])
    if(!/^[a-z0-9_-]{1,60}$/.test(row.id??'')||seen.has(row.id))throw Error('Invalid scenario identity')
    seen.add(row.id)
    const cost=row.operatingCostYen==null?null:integer(row.operatingCostYen,'assumed operating cost yen',0,1000000000)
    const direct=bp(row.directAdPageBp,'direct ad-page share bp'), entry=bp(row.eligibleEntryBp,'eligible source share bp'), transition=bp(row.toAdPageBp,'transition bp')
    if(direct+entry>B)throw Error('Overlapping entry shares')
    const routed=entry*transition, opportunities=direct*B+routed
    if(!Array.isArray(row.programs)||!row.programs.length||row.programs.length>10)throw Error('Invalid programs')
    let allocationTotal=0n, sum=0n
    const partners=new Set()
    const programs=row.programs.map(p=>{
      checkKeys(p,['partner','rewardYen','rewardAsOf','allocationBp','visibleAdPageBp','clickPerVisibleBp','generatedPerClickBp','approvedPerGeneratedBp'])
      if(!/^[a-z0-9_-]{1,40}$/.test(p.partner??'')||partners.has(p.partner))throw Error('Duplicate or invalid partner')
      partners.add(p.partner)
      // Reuse strict reward, verification date and partner validation.
      planAffiliateProfit({site:input.site,targetNetYen:1,operatingCostYen:0,scenarios:[
        {id:p.partner,partner:p.partner,rewardYen:p.rewardYen,rewardAsOf:p.rewardAsOf,clicksPerPageViewBp:1,confirmedPerClickBp:1}
      ]})
      const allocation=bp(p.allocationBp,'exclusive program allocation bp')
      const visible=bp(p.visibleAdPageBp,'visible bp'), click=bp(p.clickPerVisibleBp,'click bp')
      const generated=bp(p.generatedPerClickBp,'generated bp'), approval=bp(p.approvedPerGeneratedBp,'approved bp')
      allocationTotal+=allocation
      const confirmedNumerator=opportunities*allocation*visible*click*generated*approval
      const revenueNumerator=confirmedNumerator*BigInt(p.rewardYen)
      sum+=revenueNumerator
      return {p,allocated:opportunities*allocation,visible:opportunities*allocation*visible,click:opportunities*allocation*visible*click,
        generated:opportunities*allocation*visible*click*generated,confirmed:confirmedNumerator,revenue:revenueNumerator}
    })
    if(allocationTotal>B)throw Error('Program allocations must not double-count opportunities')
    const minBase=cost===null||sum===0n?null:ceilDiv(BigInt(target+cost)*den,sum)
    const totalForBase=base=>base+ceilDiv(base*routed,B**2n)
    const project=total=>{
      const totalBudget=BigInt(total)
      const base=totalBudget*B**2n/(B**2n+routed)
      const modeledTotal=totalForBase(base)
      const gross=base*sum/den
      return {totalPvBenchmark:total,modeledBasePv:safe(base),modeledTotalPv:safe(modeledTotal),
        expectedGrossYenFloor:safe(gross),expectedNetYenFloor:cost===null?null:safe(gross)-cost,
        programs:programs.map(({p,allocated,visible,click,generated,confirmed,revenue})=>({
          partner:p.partner,expectedAllocatedPages:decimal(base*allocated,B**3n),expectedVisiblePages:decimal(base*visible,B**4n),
          expectedClicks:decimal(base*click,B**5n),expectedGenerated:decimal(base*generated,B**6n),
          expectedApproved:decimal(base*confirmed,den),expectedGrossYenFloor:safe(base*revenue/den)
        }))}
    }
    return {id:row.id,assumedOperatingCostYen:cost,assumptions:{directAdPageBp:row.directAdPageBp,eligibleEntryBp:row.eligibleEntryBp,toAdPageBp:row.toAdPageBp,programs:row.programs},
      unusedAllocationBp:safe(B-allocationTotal),expectedGrossYenPerBasePv:decimal(sum,den),
      requiredExpectedBasePv:minBase===null?null:safe(minBase),requiredExpectedTotalPv:minBase===null?null:safe(totalForBase(minBase)),
      projections:benchmarks.map(project)}
  })
  return {site:input.site,kind:'hypothetical-mixed-expected-value-not-measured',targetNetYen:target,rows,outboundRequests:0,
    caveat:'Mutually exclusive program allocation; incremental destination PV included once. Fractional expected counts truncated to 2 decimals, yen rounded down, no guarantee of any conversion. Required PV targets expected value, not an integer quota of confirmed conversions. Actual cohort data and current rewards/settlement/cost are not inferred. No cohort, no actual rate replacement; dates of historical reward conditions are not a live verification.'}
}
