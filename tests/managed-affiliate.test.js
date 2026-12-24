import assert from 'node:assert/strict'
import test from 'node:test'
import { affiliateDestinations, approvedValuationPages, vehicleDecisionHtml, isProgramStopped, managedCampaigns } from '../src/affiliate.js'
import { inspectManagedCampaign, selectManagedAffiliate, managedAffiliatePlaceholder, managedAffiliateHtml,
  managedAffiliateClickDetails, mountManagedAffiliate } from '../src/managed-affiliate.js'

const now=Date.parse('2026-12-17T00:00:00Z')
const reviewNow=Date.parse('2026-12-24T01:15:43Z')
const reviewBy='2027-01-07T01:15:43Z'
const future='2026-12-25T00:00:00Z'
const path='/noah-80-used-check.html'
const overlap='/n-box-jf1-used-check.html'
const purchaseCreative='<a href="https://px.a8.net/svt/ejp?a8mat=fixture" rel="nofollow">TEST</a><img width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=fixture" alt="">'
const valMat=new URL(affiliateDestinations.valuation.creativeHtml.match(/href="([^"]+)"/)[1]).searchParams.get('a8mat')
const buy={state:'verified-active',partner:'a8_idom_stock_inquiry_04_0916',evidence:'fixture-only',
  verifiedAt:'2026-12-16T00:00:00Z',reviewBy:future,expiresAt:null,approvedMat:'fixture',creativeHtml:purchaseCreative,
  scope:{paths:[path,overlap],autoIntents:[]}}
const sale={state:'verified-active',partner:'a8_s00000014380003',evidence:'fixture-only',
  verifiedAt:buy.verifiedAt,reviewBy:future,expiresAt:null,approvedMat:valMat,creativeHtml:affiliateDestinations.valuation.creativeHtml,
  scope:{paths:[overlap,'/noah-70-used-check.html'],autoIntents:[]}}
const opts={campaigns:{usedCarSearch:buy,valuation:sale},now}
test('authenticated candidate activates 48 stock and 6 non-overlapping sale guides; six legacy placements remain',()=>{
  const paths=new Set(Object.values(managedCampaigns).flatMap(c=>c.scope.paths))
  const selected=[...paths].map(path=>selectManagedAffiliate(path,{now:reviewNow}))
  assert.equal(selected.filter(c=>c?.key==='usedCarSearch').length,48)
  assert.equal(selected.filter(c=>c?.key==='valuation').length,6)
  assert.equal(approvedValuationPages().length,6)
  for(const pagePath of approvedValuationPages()) assert.match(vehicleDecisionHtml(undefined,{pagePath}),/data-referral="valuation"/)
  const disabled={...managedCampaigns.usedCarSearch,state:'authorization-required'}
  assert.equal(managedAffiliatePlaceholder(path,{now:reviewNow,campaigns:{usedCarSearch:disabled}}),'')
  assert.equal(managedAffiliateHtml(path,{now:Date.parse(reviewBy)}),null)
})
test('verified official code on specific scope renders one contextual ad, static HTML only inert marker',()=>{
  const p=managedAffiliatePlaceholder(path,opts)
  assert.equal(p,'<div data-managed-affiliate-root></div>')
  assert.doesNotMatch(p,/a8\.net|href=|<img/)
  const html=managedAffiliateHtml(overlap,opts).html
  assert.ok(html.includes(purchaseCreative))
  assert.match(html,/PR・広告/)
  assert.match(html,/data-managed-program="usedCarSearch"/)
  assert.doesNotMatch(html,/data-managed-program="valuation"/)
  assert.equal(selectManagedAffiliate('/noah-70-used-check.html',opts).key,'valuation')
  assert.equal(selectManagedAffiliate(path,{...opts,publicationEnabled:false}),null)
})
test('verified scope still rejects arbitrary, blocked, utility and non-guide pages',()=>{
  const broad={...buy,scope:{paths:[path],autoIntents:['used-car-check']}}
  const a={campaigns:{usedCarSearch:broad},now}
  assert.equal(selectManagedAffiliate('/new-model-2027-used-check.html',a).key,'usedCarSearch')
  assert.equal(selectManagedAffiliate('/new-model-2027-fuel-cost.html',a),null)
  assert.equal(selectManagedAffiliate('/new-model-2027-used-check.html',{...a,pageKind:'comparison'}),null)
  for(const p of ['/privacy.html','/cars/noah.html','/used-car-condition-checklist.html','/sale-loan-balance-purchase-cash.html','/new-model-used-check.html?x=1']) assert.equal(selectManagedAffiliate(p,a),null)
  assert.equal(inspectManagedCampaign('usedCarSearch',{...buy,scope:{paths:['/unknown.html'],autoIntents:[]}},now).active,false)
})
test('bad evidence, dates, wrong partner/material and malformed advertisement fail closed',()=>{
  for(const patch of [{state:'authorization-required'},{state:'ended'},{state:'suspended'},{evidence:null},
    {verifiedAt:'2026-12-18T00:00:00Z'},{reviewBy:'2027-01-01T00:00:00Z'},{reviewBy:'2026-02-31T00:00:00Z'},
    {partner:'a8_fake'},{creativeHtml:null},{approvedMat:'different'},
    {creativeHtml:purchaseCreative.replace('a8mat=fixture','a8mat=fixture&extra=1')}]) {
      assert.equal(inspectManagedCampaign('usedCarSearch',{...buy,...patch},now).active,false,JSON.stringify(patch))
  }
  assert.equal(isProgramStopped('valuation',now,{valuation:{state:'ended'}}),true)
  assert.equal(isProgramStopped('valuation',now,{valuation:{state:'suspended'}}),true)
  assert.equal(isProgramStopped('valuation',now,{valuation:{state:'verified-active',expiresAt:'2026-12-16T00:00:00Z'}}),true)
  assert.equal(isProgramStopped('valuation',now,managedCampaigns),false)
})
test('review deadline or known expiration stops creative, even if a published marker remains',()=>{
  const expires='2026-12-18T00:00:00Z'
  const record={...buy,expiresAt:expires}
  const o={campaigns:{usedCarSearch:record},now}
  assert.equal(managedAffiliateHtml(path,o).cutoff,Date.parse(expires))
  assert.equal(managedAffiliateHtml(path,{...o,now:Date.parse(expires)}),null)
  assert.equal(managedAffiliateHtml(path,{...opts,now:Date.parse(future)}),null)
})
function mockClick(overrides={}) {
  const anchor={href:overrides.href??'https://px.a8.net/svt/ejp?a8mat=fixture'}
  const wrapper={dataset:{managedProgram:'usedCarSearch',offer:'used-car-stock-inquiry',partner:buy.partner,
      placement:'purchase-decision',slot:'guide-decision',...overrides.dataset},
    contains:a=>a===anchor,querySelector:()=>({src:overrides.pixel??'https://www19.a8.net/0.gif?a8mat=fixture'})}
  const target={closest:s=>s==='a[href]'?anchor:s==='[data-managed-program]'?wrapper:null}
  return {wrapper,target}
}
test('click analytics validate exact source anchor/pixel/approved scope and emit no query or PII',()=>{
  const {wrapper,target}=mockClick()
  const detail=managedAffiliateClickDetails(wrapper,target,path,opts)
  assert.deepEqual(detail,{name:'click_used_car_search',parameters:{offer:'used-car-stock-inquiry',partner:buy.partner,
    page_path:path,placement:'purchase-decision',placement_slot:'guide-decision'}})
  assert.doesNotMatch(JSON.stringify(detail),/a8mat|https:\/\//)
  for(const overrides of [{href:'https://example.test/'},{pixel:'https://www19.a8.net/0.gif?a8mat=other'},{dataset:{slot:'other'}}]) {
    const m=mockClick(overrides)
    assert.equal(managedAffiliateClickDetails(m.wrapper,m.target,path,opts),null)
  }
  assert.equal(managedAffiliateClickDetails(wrapper,target,'/unreviewed.html',opts),null)
})
test('mounted creative auto-removes at deadline and blocks stale browser navigation before timer',()=>{
  let callback,listener,html='',current=now,prevented=0,tracked=0
  const root={set innerHTML(v){html=v},replaceChildren(){html=''},addEventListener:(_,fn)=>{listener=fn}}
  const mounted=mountManagedAffiliate(root,path,()=>tracked++,{campaigns:opts.campaigns,now:()=>current,
    schedule:(fn,delay)=>{callback=fn;assert.equal(delay,Date.parse(future)-now);return 1},cancel:()=>{}})
  assert.equal(mounted,true);assert.match(html,/data-managed-program="usedCarSearch"/)
  const {target}=mockClick()
  const e={target,preventDefault:()=>prevented++,stopImmediatePropagation:()=>{}}
  listener(e);assert.equal(tracked,1)
  current=Date.parse(future);listener(e)
  assert.equal(prevented,1);assert.equal(html,'');assert.equal(tracked,1)
  callback();assert.equal(html,'')
})

test('reviewed growth guides render one relevant placement and stop at the preserved 12/31 JST review deadline',()=>{
  const purchases=["/stepwgn-rp-family-used-check.html","/spacia-mk94s-family-used-check.html","/spacia-mk53s-used-check.html","/prius-30-50-used-check.html","/solio-family-used-check.html","/freed-2024-seats-used-check.html","/noah-voxy-90-used-check.html","/serena-c27-c28-propilot-used-check.html"]
  const sales=["/legacy-bp5-levorg-vn-wagon-replacement.html","/repair-before-selling-car-as-is-replacement-cost.html","/inspection-before-replacement-repair-or-sell.html"]
  for(const [key,paths] of [['usedCarSearch',purchases],['valuation',sales]]) for (const pagePath of paths) {
    const selected=selectManagedAffiliate(pagePath,{now:reviewNow})
    assert.equal(selected?.key,key,pagePath)
    assert.equal(managedAffiliatePlaceholder(pagePath,{now:reviewNow}),'<div data-managed-affiliate-root></div>')
    const html=managedAffiliateHtml(pagePath,{now:reviewNow})
    assert.match(html.html,/PR・広告/)
    assert.equal((html.html.match(/data-managed-program=/g)||[]).length,1)
    assert.equal(html.cutoff,Date.parse(reviewBy))
    assert.equal(managedAffiliateHtml(pagePath,{now:html.cutoff}),null)
    assert.equal(managedAffiliateHtml(pagePath,{now:reviewNow,pageKind:'comparison'}),null)
  }
  for(const p of ['/aqua-mxpk-auxiliary-battery-ln0-used-check.html','/privacy.html','/trade-in-vs-separate-sale.html']) assert.equal(selectManagedAffiliate(p,{now:reviewNow}),null)
})

test('four purchase-intent comparison guides retain single verified placement and expiry',()=>{
  for(const pagePath of ["/noah-80-2019-x-eight-vs-si-wxb2-eight-used.html","/voxy-80-2019-zs-vs-kirameki2-eight-power-door-repair.html","/aqua-nhp10-2011-l-vs-s-ff-used-value.html","/roomy-2020-custom-gt-ff-vs-g-4wd-used.html"]) {
    assert.equal(selectManagedAffiliate(pagePath,{now:reviewNow})?.key,'usedCarSearch');
    assert.equal(managedAffiliatePlaceholder(pagePath,{now:reviewNow}),'<div data-managed-affiliate-root></div>');
    const result=managedAffiliateHtml(pagePath,{now:reviewNow});
    assert.match(result.html,/PR・広告/);
    assert.equal((result.html.match(/data-managed-program=/g)||[]).length,1);
    assert.equal(result.cutoff,Date.parse(reviewBy));
    assert.equal(managedAffiliateHtml(pagePath,{now:result.cutoff}),null);
    assert.equal(managedAffiliateHtml(pagePath,{now:reviewNow,pageKind:'comparison'}),null);
  }
})


test('four additional independently reviewed used-car decisions stay within scope and stop at expiry',()=>{
  for(const path of ["/levorg-vm-vn-eyesight-x-used.html","/cx5-kf-2023-xd-smart-mt-vs-proactive-at-ff-used.html","/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html","/used-car-estimate-repair-warranty-total.html"]) {
    assert.equal(selectManagedAffiliate(path,{now:reviewNow})?.key,'usedCarSearch',path)
    const result=managedAffiliateHtml(path,{now:reviewNow})
    assert.match(result.html,/PR・広告/)
    assert.equal((result.html.match(/data-managed-program=/g)||[]).length,1)
    assert.equal(managedAffiliateHtml(path,{now:result.cutoff}),null)
    assert.equal(managedAffiliateHtml(path,{now:reviewNow,pageKind:'comparison'}),null)
  }
})


test('four subsequent purchase decisions show one contextual approved placement, never beyond scope or review expiry',()=>{
  for(const [path,expected] of Object.entries({"/corollacross-2026-z-adventure-exterior-used.html":"2026年Z“Adventure”と標準Zの候補は正式仕様・駆動と追加用品の装着状況を写真の印象だけで判断せず、注文書、保証範囲、支払総額を販売店で照合しましょう。","/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html":"2016年型i-DCDと2024年型e:HEVを分け、駆動・乗車定員・点検記録・ハイブリッド機構の保証範囲を中古車の見積書で確認しましょう。","/voxy-80-zs-seven-eight-seats-used.html":"2019年FFガソリンZSの7人・8人乗りを区別し、実際の座席配置、スライドドア、3列目使用時の荷室と支払総額を販売店で確認しましょう。","/rav4-50-2019-three-awd-systems-used-choice.html":"2019年RAV4の候補は正式グレードと駆動方式を照合し、四輪のタイヤ状態、下回りの補修歴、保証範囲と支払総額を比べましょう。"})){
    assert.equal(selectManagedAffiliate(path,{now:reviewNow})?.key,'usedCarSearch',path)
    const result=managedAffiliateHtml(path,{now:reviewNow})
    assert.ok(result.html.includes(expected),path)
    assert.match(result.html,/PR・広告/)
    assert.equal((result.html.match(/data-managed-program=/g)||[]).length,1)
    assert.equal(result.cutoff,Date.parse(reviewBy))
    assert.equal(managedAffiliateHtml(path,{now:result.cutoff}),null)
    assert.equal(managedAffiliateHtml(path,{now:reviewNow,pageKind:'comparison'}),null)
  }
})



test('five specific purchase-decision guides extend the same stock material without widening scope',()=>{
  const expected={
  "/alphard-40-z-2025-gas-hev-used-five-year-cost.html": "2025年1月のZ・FF・7人乗り同士でガソリンとHEVの中古見積りを揃え、電池・整備履歴、保証範囲と支払総額を確認しましょう。",
  "/stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used.html": "2015年型RPターボと2017年型SPADAハイブリッドを混同せず、駆動・装備、電装や過給機の点検記録、保証と支払総額を比べましょう。",
  "/nbox-jf3-2017-g-ex-na-vs-turbo-ff-used.html": "2017年JF3のG・EXのNAとターボは、正式グレードと整備記録、CVT・後席の現車確認、保証と支払総額で比べましょう。",
  "/alphard-30-2015-vs-2018-v6-eight-speed-used.html": "30系V6の2015年型6速ATと2018年改良8速ATを区別し、エンジン型式、変速状態、整備履歴、保証と支払総額を確認しましょう。",
  "/prius-phv-2017-four-vs-2019-five-seat-used.html": "2019年5月の定員変更を境に4人・5人乗りを車検証と現車で確かめ、充電機器、装備、保証と支払総額を確認しましょう。"
}
  for(const [path,advice] of Object.entries(expected)) {
    const selected=selectManagedAffiliate(path,{now:reviewNow})
    assert.equal(selected?.key,'usedCarSearch',path)
    assert.equal(selected.scope.paths.includes(path),true)
    assert.deepEqual(selected.scope.autoIntents,[])
    assert.equal(selected.creative,managedCampaigns.usedCarSearch.creativeHtml)
    const html=managedAffiliateHtml(path,{now:reviewNow})
    assert.ok(html.html.includes(advice),path)
    assert.match(html.html,/PR・広告/)
    assert.equal((html.html.match(/data-managed-program=/g)||[]).length,1)
    assert.equal(managedAffiliatePlaceholder(path,{now:reviewNow}),'<div data-managed-affiliate-root></div>')
    assert.equal(managedAffiliateHtml(path,{now:html.cutoff}),null)
    assert.equal(html.cutoff,Date.parse(reviewBy))
    assert.equal(managedAffiliateHtml(path,{now:reviewNow,pageKind:'comparison'}),null)
    assert.equal(managedAffiliateHtml(path,{now:reviewNow,publicationEnabled:false}),null)
  }
  for(const path of ['/trade-in-vs-separate-sale.html','/aqua-mxpk-auxiliary-battery-ln0-used-check.html','/unrelated-2026-used-check.html','/privacy.html']) {
    assert.equal(selectManagedAffiliate(path,{now:reviewNow}),null)
  }
})

test('managed visibility reports only the authorized active creative dimensions and stops on expiry',()=>{
  let view, expiry, stopped=0, current=now
  const messages=[]
  const { wrapper,target }=mockClick()
  const anchor=target.closest('a[href]')
  anchor.closest=sel=>sel==='a[href]'?anchor:null
  const originalQuery=wrapper.querySelector
  wrapper.querySelector=sel=>sel==='a[href]'?anchor:originalQuery(sel)
  const root={set innerHTML(_){},replaceChildren(){},addEventListener(){},querySelector:()=>wrapper}
  assert.equal(mountManagedAffiliate(root,path,(name,params)=>messages.push({name,params}),{
    campaigns:opts.campaigns,now:()=>current,schedule:fn=>{expiry=fn;return 1},cancel(){},
    observeView:(a,fn)=>{assert.equal(a,anchor);view=fn;return ()=>stopped++}
  }),true)
  view()
  assert.equal(messages.length,1)
  assert.equal(messages[0].name,'view_managed_affiliate')
  assert.deepEqual(messages[0].params,managedAffiliateClickDetails(wrapper,anchor,path,opts).parameters)
  assert.doesNotMatch(JSON.stringify(messages),/a8mat|https:\/\//)
  const legitimateHref=anchor.href;anchor.href='https://example.test/'
  view();assert.equal(messages.length,1)
  anchor.href=legitimateHref;current=Date.parse(future)
  view();assert.equal(messages.length,1)
  expiry();assert.equal(stopped,1)
})


test('ten reviewed purchase guides retain exact material, placement, PR and expiry; no automatic scope widening',()=>{
  const candidates={
  "/rav4-50-x-gas-ff-vs-4wd-used.html": "2019年XのFF・4WDを販売票で区別し、普段の路面条件、駆動方式、整備履歴と支払総額を比べましょう。",
  "/roomy-2016-gs-ff-4wd-used-choice.html": "2016年G SのFFと4WDを混同せず、駆動と安全装備、後席と整備履歴を条件として在庫を比較しましょう。",
  "/tanto-la650-delicamini-b3-used-family.html": "家族の乗降を確かめたら、年式・駆動・スライドドア装備を指定して、保証と総額を揃えて比較しましょう。",
  "/yaris-2020-g-15-six-mt-vs-cvt-used.html": "1.5L Gの6MTとCVTは型式・変速機を販売票で確認し、試乗と整備記録、保証を含めて見積もりましょう。",
  "/stepwgn-rp3-2020-modulox-seven-eight-seat-used.html": "Modulo Xの7人・8人乗りは車検証と実際の2列目で確認し、座席仕様を揃えた見積りを比較しましょう。",
  "/voxy-70-2011-kirameki2-vs-2013-kiramekiz-used.html": "煌IIと煌Zは年次と正式な装備を販売票で区別し、ドアの作動、整備と保証を含めた支払総額を確認しましょう。",
  "/vitz-130-2017-hybrid-f-vs-yaris-210-2020-hybrid-g-used.html": "2017年ヴィッツHV Fと2020年ヤリスHV Gの安全装備を現車で確認し、電池・整備記録と保証、支払総額を比べましょう。",
  "/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html": "カスタムXSの自然吸気・ターボ、型式と駆動を確認し、過給機や安全装備、保証と支払総額で比較しましょう。",
  "/noah-70-2010-x-l-selection-hid-4wd-used.html": "2010年ノアのX LセレクションはHID装備と駆動方式を現車で識別し、年式相応の整備・修復歴、保証と総額を確認しましょう。",
  "/nbox-jf1-2015-turbo-slide-rear-seat-used.html": "2015年N-BOXのターボと後席スライドは正式仕様と現車で照合し、4WDの条件、整備記録、保証と総額を比べましょう。"
}
  for(const [path,advice] of Object.entries(candidates)) {
    const selected=selectManagedAffiliate(path,{now:reviewNow})
    assert.equal(selected?.key,'usedCarSearch',path)
    assert.equal(selected.creative,managedCampaigns.usedCarSearch.creativeHtml)
    assert.equal(selected.slot,'guide-decision')
    assert.deepEqual(selected.scope.autoIntents,[])
    const html=managedAffiliateHtml(path,{now:reviewNow})
    assert.ok(html.html.includes(advice),path)
    assert.match(html.html,/PR・広告/)
    assert.equal((html.html.match(/data-managed-program=/g)||[]).length,1)
    assert.equal(managedAffiliateHtml(path,{now:html.cutoff}),null)
  }
  for(const path of ['/aqua-mxpk-auxiliary-battery-ln0-used-check.html','/yaris-2020-turn-tilt-seat-type-one-two-used.html','/noah-voxy-2026-efour-sx-sg-seven-used.html']) assert.equal(selectManagedAffiliate(path,{now:reviewNow}),null)
})


test('approved InsWeb material has four explicit insurance guides; legacy scope and ad count unchanged',()=>{
  const checked=reviewNow
  const target='/car-tax-insurance-maintenance-budget.html'
  const record=managedCampaigns.insuranceQuote
  const paths=new Set(Object.values(managedCampaigns).flatMap(c=>c.scope.paths))
  const selected=[...paths].map(page=>selectManagedAffiliate(page,{now:checked}))
  assert.equal(selected.filter(c=>c?.key==='usedCarSearch').length,48)
  assert.equal(selected.filter(c=>c?.key==='valuation').length,6)
  assert.deepEqual(selected.filter(c=>c?.key==='insuranceQuote').map(c=>c.pagePath),['/car-tax-insurance-maintenance-budget.html', '/used-car-delivery-cash-optional-insurance-loan.html', '/second-car-household-first-year-overlapping-cost.html', '/seven-seat-compact-vs-minivan-total-budget.html'])
  assert.equal(approvedValuationPages().length,6)
  assert.equal(managedAffiliatePlaceholder(target,{now:checked}),'<div data-managed-affiliate-root></div>')
  const result=managedAffiliateHtml(target,{now:checked})
  assert.match(result.html,/PR・広告/)
  assert.match(result.html,/data-managed-program="insuranceQuote"/)
  assert.ok(result.html.includes(record.creativeHtml))
  assert.match(result.html,/免責額/)
  assert.equal(result.cutoff,Date.parse(reviewBy))
  const offer=selectManagedAffiliate(target,{now:checked})
  const anchor={href:offer.urls.link,closest:()=>anchor}
  const wrapper={dataset:{managedProgram:offer.key,offer:offer.spec.offer,partner:offer.partner,placement:offer.spec.placement,slot:offer.slot},
    contains:a=>a===anchor,querySelector:()=>({src:offer.urls.pixel})}
  assert.deepEqual(managedAffiliateClickDetails(wrapper,anchor,target,{now:checked}),
    {name:'click_auto_insurance_quote',parameters:{offer:'auto-insurance-quote',partner:record.partner,page_path:target,placement:'insurance-decision',placement_slot:'guide-decision'}})
  assert.equal(managedAffiliateHtml(target,{now:result.cutoff}),null)
  assert.equal(managedAffiliateHtml(target,{now:checked,publicationEnabled:false}),null)
  assert.equal(managedAffiliateHtml(target,{now:checked,campaigns:{insuranceQuote:{...record,state:'ended'}}}),null)
  assert.equal(inspectManagedCampaign('insuranceQuote',{...record,scope:{paths:['/about.html'],autoIntents:[]}},checked).active,false)
  assert.equal(inspectManagedCampaign('insuranceQuote',{...record,scope:{paths:[],autoIntents:['insurance-check']}},checked).active,false)
  assert.equal(inspectManagedCampaign('insuranceQuote',{...record,approvedMat:'modified'},checked).active,false)
  assert.equal(managedAffiliateHtml('/car-insurance-deductible-compare.html',{now:checked}),null)
})

test('additional insurance guides are limited to appropriate purchase decisions',()=>{
  const now=reviewNow
  for(const [page,advice] of [['/used-car-delivery-cash-optional-insurance-loan.html',/納車予定日/],['/second-car-household-first-year-overlapping-cost.html',/二台を持つ期間/],['/seven-seat-compact-vs-minivan-total-budget.html',/家族が運転する範囲/]]){
    const html=managedAffiliateHtml(page,{now})
    assert.match(html.html,advice)
    assert.match(html.html,/PR・広告/)
    assert.equal((html.html.match(/data-managed-program=/g)||[]).length,1)
    assert.ok(html.html.includes(managedCampaigns.insuranceQuote.creativeHtml))
  }
  for(const page of ['/car-loan-three-five-ten-year-ownership.html','/hybrid-purchase-gap-total-ownership.html','/car-insurance-deductible-compare.html','/cars/noah.html']){
    assert.notEqual(selectManagedAffiliate(page,{now})?.key,'insuranceQuote')
  }
})


test('family budget placement does not replace another authorized program and expires closed',()=>{
 const path='/seven-seat-compact-vs-minivan-total-budget.html', now=reviewNow
 const offer=selectManagedAffiliate(path,{now})
 assert.equal(offer.key,'insuranceQuote')
 assert.equal(offer.slot,'guide-decision')
 assert.equal(offer.creative,managedCampaigns.insuranceQuote.creativeHtml)
 assert.equal(managedAffiliateHtml(path,{now:offer.cutoff}),null)
 assert.equal(managedAffiliateHtml(path,{now,pageKind:'car'}),null)
})
