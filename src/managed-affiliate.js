import { observeAffiliateLink } from './affiliate-link-visibility.js'
// New guide placements are independent of the six already approved legacy
// placements. No new ad may load until account, creative and scope have
// been verified against the registered CarVista media. All records fail
// closed after their review deadline, even in cached static deployments.
import { affiliateDestinations, affiliatePublication, isAuthenticA8Creative, purchasePages, pendingValuationPages, managedCampaigns, isProgramStopped } from './affiliate.js'

export { managedCampaigns } from './affiliate.js'

const reviewWindowMs = 14 * 24 * 60 * 60 * 1000
// Prepared only: no record in managedCampaigns, so no real placement can render.
const inspectionPilotCreative = "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BISV4+9DKSS2+52GW+HVFKY\" rel=\"nofollow\">【掲載店舗数No.1】車検は楽天がお得！</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www12.a8.net/0.gif?a8mat=4BISV4+9DKSS2+52GW+HVFKY\" alt=\"\">"
const known = Object.freeze({
  usedCarSearch: new Set(purchasePages),
  valuation: new Set(pendingValuationPages),
  inspectionQuote: new Set(['/car-loan-three-five-ten-year-ownership.html','/hybrid-purchase-gap-total-ownership.html']),
  insuranceQuote: new Set(['/car-tax-insurance-maintenance-budget.html', '/used-car-delivery-cash-optional-insurance-loan.html', '/second-car-household-first-year-overlapping-cost.html', '/seven-seat-compact-vs-minivan-total-budget.html']),
})
const expected = Object.freeze({
  inspectionQuote: { partner: 'a8_s00000023648003', offer: 'vehicle-inspection-quote', placement: 'inspection-decision', event: 'click_vehicle_inspection_quote', intent: 'inspection-check', title: '車検費用を見積りで確かめるとき', advice: '車検満了日、法定費用、検査・基本整備料、追加整備の範囲をそろえ、店舗ごとの見積総額を確認しましょう。予約・車検実施は任意です。' },
  insuranceQuote: { partner: 'a8_s00000000352007', offer: 'auto-insurance-quote',
    placement: 'insurance-decision', event: 'click_auto_insurance_quote', intent: 'insurance-check',
    title: '任意保険の年額を見積もるとき', advice: '運転者の範囲、年齢条件、年間走行距離、車両保険の有無・免責額、補償額をそろえ、補償内容と見積りの年額を比較しましょう。見積りは契約ではありません。' },
  usedCarSearch: { partner: 'a8_idom_stock_inquiry_04_0916', offer: 'used-car-stock-inquiry',
    placement: 'purchase-decision', event: 'click_used_car_search', intent: 'used-car-check',
    title: '中古車の在庫を確認する前に', advice: '型式、年式、定員と装備を絞り、修復歴・保証・支払総額を同条件で確認しましょう。' },
  valuation: { partner: 'a8_s00000014380003', offer: 'vehicle-valuation',
    placement: 'replacement-decision', event: 'click_vehicle_valuation', intent: 'replacement-check',
    title: '乗り換え前に売却の条件を確認', advice: '今の車の型式、走行距離、引渡日を整理し、売却額の有効期限と手取り額を下取り見積もりと比べましょう。' },
})
// Editorially reviewed, decision-specific guidance; no compensation-based ranking.
const decisionAdvice = Object.freeze({
  "/seven-seat-compact-vs-minivan-total-budget.html": "7人乗り候補を絞ったら、家族が運転する範囲、年齢条件、用途、年間走行距離、車両保険の補償範囲・免責額をそろえ、候補車ごとの年額を比較しましょう。見積りは契約ではありません。",
  "/used-car-delivery-cash-optional-insurance-loan.html": "納車予定日と補償開始日、初回保険料の支払日を分けて確認します。補償と運転者条件をそろえた見積りを取り、年間保険料と初回の現金を購入計算へ反映しましょう。",
  "/second-car-household-first-year-overlapping-cost.html": "追加車と旧車それぞれの運転者・用途・年間走行距離で見積りを取得し、二台を持つ期間だけ保険料を重ねて比較しましょう。契約条件は保険会社に確認してください。",
  "/rav4-50-x-gas-ff-vs-4wd-used.html": "2019年XのFF・4WDを販売票で区別し、普段の路面条件、駆動方式、整備履歴と支払総額を比べましょう。",
  "/roomy-2016-gs-ff-4wd-used-choice.html": "2016年G SのFFと4WDを混同せず、駆動と安全装備、後席と整備履歴を条件として在庫を比較しましょう。",
  "/tanto-la650-delicamini-b3-used-family.html": "家族の乗降を確かめたら、年式・駆動・スライドドア装備を指定して、保証と総額を揃えて比較しましょう。",
  "/yaris-2020-g-15-six-mt-vs-cvt-used.html": "1.5L Gの6MTとCVTは型式・変速機を販売票で確認し、試乗と整備記録、保証を含めて見積もりましょう。",
  "/stepwgn-rp3-2020-modulox-seven-eight-seat-used.html": "Modulo Xの7人・8人乗りは車検証と実際の2列目で確認し、座席仕様を揃えた見積りを比較しましょう。",
  "/voxy-70-2011-kirameki2-vs-2013-kiramekiz-used.html": "煌IIと煌Zは年次と正式な装備を販売票で区別し、ドアの作動、整備と保証を含めた支払総額を確認しましょう。",
  "/vitz-130-2017-hybrid-f-vs-yaris-210-2020-hybrid-g-used.html": "2017年ヴィッツHV Fと2020年ヤリスHV Gの安全装備を現車で確認し、電池・整備記録と保証、支払総額を比べましょう。",
  "/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html": "カスタムXSの自然吸気・ターボ、型式と駆動を確認し、過給機や安全装備、保証と支払総額で比較しましょう。",
  "/noah-70-2010-x-l-selection-hid-4wd-used.html": "2010年ノアのX LセレクションはHID装備と駆動方式を現車で識別し、年式相応の整備・修復歴、保証と総額を確認しましょう。",
  "/nbox-jf1-2015-turbo-slide-rear-seat-used.html": "2015年N-BOXのターボと後席スライドは正式仕様と現車で照合し、4WDの条件、整備記録、保証と総額を比べましょう。",
  "/alphard-40-z-2025-gas-hev-used-five-year-cost.html": "2025年1月のZ・FF・7人乗り同士でガソリンとHEVの中古見積りを揃え、電池・整備履歴、保証範囲と支払総額を確認しましょう。",
  "/stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used.html": "2015年型RPターボと2017年型SPADAハイブリッドを混同せず、駆動・装備、電装や過給機の点検記録、保証と支払総額を比べましょう。",
  "/nbox-jf3-2017-g-ex-na-vs-turbo-ff-used.html": "2017年JF3のG・EXのNAとターボは、正式グレードと整備記録、CVT・後席の現車確認、保証と支払総額で比べましょう。",
  "/alphard-30-2015-vs-2018-v6-eight-speed-used.html": "30系V6の2015年型6速ATと2018年改良8速ATを区別し、エンジン型式、変速状態、整備履歴、保証と支払総額を確認しましょう。",
  "/prius-phv-2017-four-vs-2019-five-seat-used.html": "2019年5月の定員変更を境に4人・5人乗りを車検証と現車で確かめ、充電機器、装備、保証と支払総額を確認しましょう。",
  "/corollacross-2026-z-adventure-exterior-used.html": "2026年Z“Adventure”と標準Zの候補は正式仕様・駆動と追加用品の装着状況を写真の印象だけで判断せず、注文書、保証範囲、支払総額を販売店で照合しましょう。",
  "/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html": "2016年型i-DCDと2024年型e:HEVを分け、駆動・乗車定員・点検記録・ハイブリッド機構の保証範囲を中古車の見積書で確認しましょう。",
  "/voxy-80-zs-seven-eight-seats-used.html": "2019年FFガソリンZSの7人・8人乗りを区別し、実際の座席配置、スライドドア、3列目使用時の荷室と支払総額を販売店で確認しましょう。",
  "/rav4-50-2019-three-awd-systems-used-choice.html": "2019年RAV4の候補は正式グレードと駆動方式を照合し、四輪のタイヤ状態、下回りの補修歴、保証範囲と支払総額を比べましょう。",
  "/noah-80-2019-x-eight-vs-si-wxb2-eight-used.html": "2019年のXとSi W×B IIでは同じ8人乗りでも装備が異なります。候補車のICS装着の有無、車庫幅、支払総額と保証を揃えて確認しましょう。",
  "/voxy-80-2019-zs-vs-kirameki2-eight-power-door-repair.html": "ZSと煌IIの8人乗りは、左右の電動スライドドアを実車で動かし、修理歴と保証対象を確認して支払総額を比較しましょう。",
  "/aqua-nhp10-2011-l-vs-s-ff-used-value.html": "初期型LとSの装備差を確認し、カタログ燃費だけで決めず、候補車の整備履歴、修復歴、保証と支払総額を比べましょう。",
  "/roomy-2020-custom-gt-ff-vs-g-4wd-used.html": "カスタムG-TのFFとGの4WDを使用環境に照らして選び、駆動方式、整備履歴、装備と支払総額を現車ごとに確認しましょう。",
  "/levorg-vm-vn-eyesight-x-used.html": "VMとVNの候補はアイサイトの世代と正式グレードを固定し、必要な支援機能の装着、修理履歴、保証、支払総額を個体ごとに確認しましょう。",
  "/cx5-kf-2023-xd-smart-mt-vs-proactive-at-ff-used.html": "XDのMTとATは変速機だけでなくタイヤ・グレードも異なります。年次と駆動方式を揃え、変速操作や整備履歴、タイヤの状態と支払総額を比較しましょう。",
  "/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html": "KF中古車を候補に残す場合は車庫寸法、2023年の正式グレード、整備・保証と支払総額を確認しましょう。KM新車の見積りとは条件を分けて比べます。",
  "/used-car-estimate-repair-warranty-total.html": "本体価格のみで選ばず、同じ条件の二つの中古車で納車前整備、別料金、保証対象、支払総額を販売店の書面で比較しましょう。",
  "/stepwgn-rp-family-used-check.html": "2017年改良の前後、後席を動かす手順、荷室の使い方を現車で確認し、同じ条件で保証と総額を比べましょう。",
  "/spacia-mk94s-family-used-check.html": "型式だけで後席装備を決めつけず、現車でフラップと荷物の積み方を確かめましょう。",
  "/spacia-mk53s-used-check.html": "標準車・カスタムと改良年を分け、現車の安全装備、保証、諸費用を同条件で比べましょう。",
  "/prius-30-50-used-check.html": "30系・50系の改良年と装備を特定し、整備履歴・修復歴・支払総額を比べましょう。",
  "/solio-family-used-check.html": "MA36S・MA37Sの候補を分け、家族が使う荷物を持参して後席と荷室の使い勝手を試しましょう。",
  "/freed-2024-seats-used-check.html": "AIR・CROSSTARと実際の定員を確認し、希望する年式・座席仕様で在庫を絞りましょう。",
  "/noah-voxy-90-used-check.html": "90系の7人・8人乗り、グレード、装着オプションを販売票と現車で照合しましょう。",
  "/serena-c27-c28-propilot-used-check.html": "C27とC28の発売時期・装備を混同せず、現車の運転支援装備、保証、整備履歴を確認しましょう。",
  "/legacy-bp5-levorg-vn-wagon-replacement.html": "ワゴンを乗り換える場合は、現在の車の手取りと次の車の支払総額を別々の見積もりで確認しましょう。",
  "/repair-before-selling-car-as-is-replacement-cost.html": "修理して売る場合と現状のまま売る場合で、費用・売却手取り・引渡時期を先に比較しましょう。",
  "/inspection-before-replacement-repair-or-sell.html": "車検満了日と納車日を整理し、売却する場合だけ査定期限と移動費を含めて比較しましょう。"
})
const excluded = new Set(['/about.html','/privacy.html','/contact.html','/editorial-policy.html','/index.html',
  '/trade-in-vs-separate-sale.html','/sale-loan-balance-purchase-cash.html','/first-year-car-cash-calendar.html',
  '/used-car-estimate-compare.html','/new-vs-used-ownership-cost.html','/car-insurance-deductible-compare.html',
  '/choose-two-vehicles.html','/parking-clearance.html','/used-car-condition-checklist.html'])
const guidePath = path => typeof path === 'string' && /^\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path) && !excluded.has(path)

function isoTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) return NaN
  const time=Date.parse(value)
  if (!Number.isFinite(time)) return NaN
  const normalized=value.includes('.')?value:value.replace('Z','.000Z')
  return new Date(time).toISOString()===normalized ? time : NaN
}
function parsedCreative(creative) {
  if (!isAuthenticA8Creative(creative)) return null
  const link = new URL(creative.match(/<a\b[^>]*href=["']([^"']+)["']/i)[1])
  const pixel = new URL(creative.match(/<img\b[^>]*src=["']([^"']+)["']/i)[1])
  return { link:link.href, pixel:pixel.href, mat:link.searchParams.get('a8mat') }
}
function autoIntent(pagePath) {
  if (/(?:-used-check|-used-compare|-used-value)\.html$/.test(pagePath)) return 'used-car-check'
  if (/(?:-replacement-check|-trade-in-check|-resale-check)\.html$/.test(pagePath)) return 'replacement-check'
  return null
}

export function inspectManagedCampaign(key, record, now = Date.now()) {
  const spec = expected[key]
  if (!spec || !record) return { state:'unconfigured', active:false }
  if (record.state !== 'verified-active') return { state:record.state === 'ended' || record.state === 'suspended' ? record.state : 'authorization-required', active:false }
  const verified = isoTime(record.verifiedAt), deadline = isoTime(record.reviewBy)
  const expiry = record.expiresAt === null ? Infinity : isoTime(record.expiresAt)
  if (!Number.isFinite(now) || !Number.isFinite(verified) || !Number.isFinite(deadline) ||
      !(Number.isFinite(expiry) || expiry === Infinity) || verified > now || deadline <= verified ||
      deadline - verified > reviewWindowMs || expiry <= verified) return {state:'invalid-review-window', active:false}
  const cutoff = Math.min(deadline,expiry)
  if (now >= cutoff) return {state:'expired', active:false}
  const scope = record.scope
  if (record.partner !== spec.partner || !/^[a-zA-Z0-9:_-]{1,100}$/.test(record.evidence??'') ||
      !scope || !Array.isArray(scope.paths) || !Array.isArray(scope.autoIntents) ||
      !scope.paths.every(path => guidePath(path) && known[key].has(path)) ||
      new Set(scope.paths).size !== scope.paths.length ||
      (['insuranceQuote','inspectionQuote'].includes(key) && scope.autoIntents.length !== 0) ||
      !scope.autoIntents.every(intent => intent===spec.intent) ||
      new Set(scope.autoIntents).size !== scope.autoIntents.length ||
      !scope.paths.length && !scope.autoIntents.length) return {state:'invalid-approved-scope',active:false}
  // Use the current authenticated console material for each new placement.
  // Keep the six legacy approved creatives untouched.
  const creative = record.creativeHtml
  const urls = parsedCreative(creative)
  if (!urls || typeof record.approvedMat !== 'string' || record.approvedMat!==urls.mat ||
      (key==='inspectionQuote' && creative!==inspectionPilotCreative) ||
      key==='valuation' && urls.mat!==new URL(affiliateDestinations.valuation.creativeHtml.match(/href=["']([^"']+)["']/i)[1]).searchParams.get('a8mat')) return {state:'invalid-creative',active:false}
  return { state:'verified-active',active:true,cutoff,creative,urls,scope,spec }
}

export function selectManagedAffiliate(pagePath, { pageKind='guide', campaigns=managedCampaigns, now=Date.now(),
  publicationEnabled=affiliatePublication.enabled }={}) {
  if (publicationEnabled!==true || pageKind!=='guide' || !guidePath(pagePath)) return null
  // One contextual placement maximum. Prioritize purchase intent on the two
  // overlapping reviewed guides, not the highest payout.
  for (const key of ['usedCarSearch','valuation','insuranceQuote','inspectionQuote']) {
    if (isProgramStopped(key,now,campaigns)) continue
    const result = inspectManagedCampaign(key,campaigns[key],now)
    if (!result.active) continue
    if (!result.scope.paths.includes(pagePath) && !result.scope.autoIntents.includes(autoIntent(pagePath))) continue
    return { key,...result,pagePath,partner:result.spec.partner,slot:'guide-decision' }
  }
  return null
}

// Static HTML contains only an inert marker, never a partner link or pixel.
// The exact creative is rendered client-side only when still authorized.
export function managedAffiliatePlaceholder(pagePath, options) {
  return selectManagedAffiliate(pagePath,options) ? '<div data-managed-affiliate-root></div>' : ''
}

export function managedAffiliateHtml(pagePath, options) {
  const offer=selectManagedAffiliate(pagePath,options)
  if (!offer) return null
  const { key, spec, partner, slot, creative, cutoff } = offer
  const html = `<aside class="comparison-cta comparison-vehicle-decision managed-affiliate" aria-labelledby="managed-affiliate-heading"><h2 id="managed-affiliate-heading">${spec.title}</h2><p>${decisionAdvice[pagePath] ?? spec.advice}</p><p class="comparison-referral">PR・広告。外部サービスへ移動します。入力した個人情報は提携先の方針に従って取り扱われます。</p><div data-managed-program="${key}" data-offer="${spec.offer}" data-partner="${partner}" data-placement="${spec.placement}" data-slot="${slot}">${creative}</div></aside>`
  return { html,cutoff }
}

export function managedAffiliateClickDetails(wrapper, target, pagePath, options) {
  const offer=selectManagedAffiliate(pagePath,options)
  const a=target?.closest?.('a[href]')
  const ds=wrapper?.dataset
  if(!offer || !a || !wrapper.contains(a) || !ds ||
     ds.managedProgram!==offer.key || ds.offer!==offer.spec.offer || ds.partner!==offer.partner ||
     ds.placement!==offer.spec.placement || ds.slot!==offer.slot) return null
  try {
    if (new URL(a.href).href!==offer.urls.link || new URL(wrapper.querySelector('img[src]')?.src).href!==offer.urls.pixel) return null
  } catch { return null }
  return {name:offer.spec.event,parameters:{offer:offer.spec.offer,partner:offer.partner,page_path:pagePath,
    placement:offer.spec.placement,placement_slot:offer.slot}}
}

// A closed tab, hard refresh, cached build or suspended browser cannot show a
// new campaign past the verified window: check before mount and navigation.
export function mountManagedAffiliate(root, pagePath, track, {now=()=>Date.now(), schedule=setTimeout,
  cancel=clearTimeout, observeView=observeAffiliateLink, ...options}={}) {
  if (!root || typeof root.addEventListener!=='function') return false
  const offer=managedAffiliateHtml(pagePath,{...options,now:now()})
  if (!offer) return false
  root.innerHTML=offer.html
  let timer
  let stopViewing = () => {}
  const disable=()=>{ stopViewing(); root.replaceChildren(); if(timer!==undefined) cancel(timer) }
  const wrapper = root.querySelector?.('[data-managed-program]')
  const anchor = wrapper?.querySelector?.('a[href]')
  if (anchor) stopViewing = observeView(anchor, () => {
    // Revalidate the exact authorized creative and expiry at report time.
    // No click or affiliate request is generated by this pure validator.
    const details = managedAffiliateClickDetails(wrapper, anchor, pagePath, {...options, now:now()})
    if (details) track('view_managed_affiliate', details.parameters)
  })
  root.addEventListener('click', event=>{
    const wrapper=event.target?.closest?.('[data-managed-program]')
    if (!wrapper) return
    const current=selectManagedAffiliate(pagePath,{...options,now:now()})
    if (!current) { event.preventDefault(); event.stopImmediatePropagation(); disable(); return }
    const details=managedAffiliateClickDetails(wrapper,event.target,pagePath,{...options,now:now()})
    if (details) track(details.name,details.parameters)
    else if (event.target?.closest?.('a[href]')) { event.preventDefault(); event.stopImmediatePropagation() }
  },true)
  const delay=Math.max(0,offer.cutoff-now())
  timer=schedule(disable,delay)
  return true
}


