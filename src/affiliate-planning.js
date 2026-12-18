// Review planning only. This module never renders, visits, or enables an ad.
// The actual publisher-approved allowlists and creatives remain in affiliate.js.
import { affiliateDestinations, affiliatePublication, isAuthenticA8Creative, pendingValuationPages, purchasePages, approvedValuationPages, managedCampaigns } from './affiliate.js'
import { selectManagedAffiliate, inspectManagedCampaign } from './managed-affiliate.js'
import { accessoryReviewReport } from './accessory-fitment-review.js'
import { a8ApplicationReport } from './a8-application-review.js'

export const programReview = Object.freeze({
  valuation: { category: 'vehicle-sale', name: 'カーネクスト', approvalEvidence: '2026-12-17 A8提携中画面（終了日未定）',
    rewardYen: 3300, rewardEvidence: '2026-12-17 A8一般メディア報酬（査定申込・電話確認・査定完了）', observedOn: '2026-12-17', proposal: 'existing-only' },
  insuranceQuote: { category: 'insurance', name: 'インズウェブ 自動車保険', approvalEvidence: '2026-12-18 A8提携承認済み・掲載条件確認記録', rewardYen: 1714, rewardEvidence: '2026-12-18 A8対象の見積もり申込報酬記録', observedOn: '2026-12-18', proposal: 'exact-three-page-review' },
  usedCarSearch: { category: 'used-car', name: 'ガリバー中古車在庫問い合わせ（04-0916）',
    approvalEvidence: '2026-12-17 A8提携中画面（終了日未定）', rewardYen: 2100, rewardEvidence: '2026-12-17 A8キャンペーン表示の通常報酬', observedOn: '2026-12-17',
    campaign: { rewardYen: 2200, starts: '2026-12-01', ends: '2027-03-31', evidence: '2026-12-17 A8提携詳細のキャンペーン条件表示' },
    proposal: 'creative-and-publication-review' },
})

// The displayed amount is a dated A8 schedule, not a live contract check.
// JST is used because the program campaign dates are Japanese calendar dates.
export function rewardScheduleAt(key, now = Date.now()) {
  const record=programReview[key]
  if(!record||!Number.isFinite(now)) throw new Error('Unknown program or evaluation date')
  const jstDate=new Date(now+9*60*60*1000).toISOString().slice(0,10)
  const campaign=record.campaign
  const inCampaign=Boolean(campaign&&jstDate>=campaign.starts&&jstDate<=campaign.ends)
  return {basis:'dated-program-schedule-not-earnings',evaluatedDateJst:jstDate,
    observedOn:record.observedOn,amountYen:jstDate<record.observedOn?null:inCampaign?campaign.rewardYen:record.rewardYen,
    campaignApplied:inCampaign,source:inCampaign?campaign.evidence:record.rewardEvidence??record.approvalEvidence}
}

// Slug tokens generate a review queue, NEVER an approval or fitment conclusion.
// The more specific intent wins; ambiguous or informational routes stay unclassified.
const valuationPages = new Set(approvedValuationPages())
const rules = [
  ['vehicle-sale', /(?:^|-)(?:trade-in|separate-sale|replacement|sale-loan|resale)(?:-|$)/],
  ['insurance', /(?:^|-)(?:insurance)(?:-|$)/],
  ['tire', /(?:^|-)(?:tire|wheel)(?:-|$)/],
  ['battery', /(?:^|-)(?:auxiliary-battery|battery)(?:-|$)/],
  ['maintenance', /(?:^|-)(?:maintenance|inspection|adblue)(?:-|$)/],
  ['child-seat', /(?:^|-)(?:child-seat|childseat|isofix)(?:-|$)/],
  ['dashcam', /(?:^|-)(?:dashcam|drive-recorder)(?:-|$)/],
  ['accessory', /(?:^|-)(?:accessory|accessories)(?:-|$)/],
  ['coating', /(?:^|-)(?:coating)(?:-|$)/],
  ['car-wash', /(?:^|-)(?:wash|washing)(?:-|$)/],
  ['lease', /(?:^|-)(?:lease)(?:-|$)/],
  ['loan', /(?:^|-)(?:loan)(?:-|$)/],
  ['used-car', /(?:^|-)(?:used|used-check|used-compare|used-value)(?:-|$)/],
  ['family-accessory', /(?:^|-)(?:family|seats|seat|cargo|luggage)(?:-|$)/],
  ['ownership-cost', /(?:^|-)(?:cost|budget|estimate|fuel)(?:-|$)/],
]

export function reviewIntent(path) {
  if (typeof path !== 'string' || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(path)) return null
  if (valuationPages.has(path)) return { category: 'vehicle-sale', status: 'existing-allowlist', program: 'valuation' }
  if (managedCampaigns.insuranceQuote?.scope?.paths?.includes(path)) return { category: 'insurance', status: 'exact-insurance-candidate', program: 'insuranceQuote' }
  if (purchasePages.has(path)) return { category: 'used-car', status: 'existing-purchase-candidate', program: 'usedCarSearch' }
  if (pendingValuationPages.includes(path)) return { category: 'vehicle-sale', status: 'pending-placement-review', program: 'valuation' }
  if (path.startsWith('/cars/')) return null // Unreviewed model hub: no automatic advertisement.
  const slug = path.slice(1, -5)
  const match = rules.find(([, regex]) => regex.test(slug))
  if (!match) return null
  return { category: match[0], status: 'editorial-review-required', program: null }
}

// URL count and review candidates use a supplied local sitemap, not a network
// request. Never follow affiliate URLs (including HEAD) or fire impression tags.
export function pathsFromSitemap(xml, origin = 'https://carvista.jp') {
  const paths = new Set()
  for (const match of String(xml).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const url = new URL(match[1])
    if (url.origin !== origin || url.search || url.hash || url.username || url.password) throw new Error('Unexpected sitemap location')
    if (paths.has(url.pathname)) throw new Error('Duplicate sitemap path')
    paths.add(url.pathname)
  }
  if (!paths.size) throw new Error('No sitemap paths')
  return [...paths].sort()
}

export function opportunityReport(paths, {now=Date.now()}={}) {
  if (!Array.isArray(paths) || new Set(paths).size !== paths.length) throw new Error('Expected unique sitemap paths')
  const candidates = {}, counts = {}, existing = [], knownPurchase = [], pendingValuation = [], knownInsurance = [], intentRows = []
  for (const path of paths) {
    const row = reviewIntent(path)
    if (!row) continue
    intentRows.push({path,...row})
    counts[row.category] = (counts[row.category] ?? 0) + 1
    if (row.status === 'existing-allowlist') existing.push(path)
    else if (row.status === 'existing-purchase-candidate') knownPurchase.push(path)
    else if (row.status === 'exact-insurance-candidate') knownInsurance.push(path)
    else if (row.status === 'pending-placement-review') pendingValuation.push(path)
    else (candidates[row.category] ??= []).push(path)
  }
  const programs = Object.fromEntries(Object.entries(programReview).map(([key, review]) => {
    const destination = affiliateDestinations[key]
    const managedRecord=inspectManagedCampaign(key,managedCampaigns[key],now)
    return [key, {
      ...review,
      scheduledReward: rewardScheduleAt(key,now),
      configuredStatus: destination?.status ?? managedRecord.state,
      managedSourceEligible: affiliatePublication.enabled && managedRecord.active,
      renderingEnabled: affiliatePublication.enabled && destination?.enabled === true &&
        destination.status === 'approved' && isAuthenticA8Creative(destination.creativeHtml),
      creativeStructureValid: isAuthenticA8Creative(destination?.creativeHtml ?? managedCampaigns[key]?.creativeHtml),
      currentContractVerified: false, // No authenticated current contract status supplied.
    }]
  }))
  const pendingValuationAll = paths.filter(path => pendingValuationPages.includes(path))
  const purchaseAndValuationOverlap = pendingValuationAll.filter(path => purchasePages.has(path))
  // Legacy fields remain compatible; managed inventory is a source-level
  // eligibility snapshot for the supplied sitemap, not live placement evidence.
  const managed = {usedCarSearch:[],valuation:[],insuranceQuote:[]}
  for(const path of paths) {
    if(existing.includes(path)) continue
    const selected=selectManagedAffiliate(path,{now,pageKind:'guide'})
    if(selected) managed[selected.key].push(path)
  }
  const managedInventory={basis:'source-eligibility-only',evaluatedAt:new Date(now).toISOString(),
    usedCarSearch:managed.usedCarSearch,valuation:managed.valuation,insuranceQuote:managed.insuranceQuote,
    legacyCount:programs.valuation.renderingEnabled?existing.length:0,
    totalEligible:managed.usedCarSearch.length+managed.valuation.length+managed.insuranceQuote.length+(programs.valuation.renderingEnabled?existing.length:0)}
  return { urlCount: paths.length, programs, existing, knownPurchase, knownInsurance, pendingValuation, pendingValuationAll, purchaseAndValuationOverlap, managedInventory,
    pendingApplications: a8ApplicationReport(intentRows,[...(programs.valuation.renderingEnabled?existing:[]),...managed.usedCarSearch,...managed.valuation,...managed.insuranceQuote],{now}),
    accessoryReview: accessoryReviewReport(paths), reviewCandidateCounts: counts, candidateSamples: Object.fromEntries(Object.entries(candidates).map(([key, rows]) => [key, rows.slice(0, 5)])),
    unclassified: paths.length - Object.values(counts).reduce((a,b) => a+b, 0),
    publicationPerformed: false, outboundRequests: 0 }
}

// A8 reporting and GA4 clicks are not equivalent. These calculations are
// planning scenarios, based on a confirmed-conversion rate after any denial.
export function revenueScenario({ targetNetYen = 30000, monthlyCostYen = 0, rewardYen, monthlyPV, eligibleShare, clickRate, confirmedRate }) {
  for (const [name, value] of Object.entries({ targetNetYen, monthlyCostYen, rewardYen, monthlyPV })) {
    if (!Number.isFinite(value) || value < 0 || (name === 'rewardYen' && value === 0)) throw new Error('Invalid amount: '+name)
  }
  for (const [name, value] of Object.entries({ eligibleShare, clickRate, confirmedRate })) {
    if (!Number.isFinite(value) || value <= 0 || value > 1) throw new Error('Invalid rate: '+name)
  }
  const requiredConfirmed = Math.ceil((targetNetYen + monthlyCostYen) / rewardYen)
  const requiredClicks = Math.ceil(requiredConfirmed / confirmedRate)
  const requiredEligiblePV = Math.ceil(requiredClicks / clickRate)
  const estimatedClicks = monthlyPV * eligibleShare * clickRate
  const estimatedConfirmed = estimatedClicks * confirmedRate
  return { basis: 'scenario-not-observed', requiredConfirmed, requiredClicks, requiredEligiblePV,
    requiredTotalPV: Math.ceil(requiredEligiblePV / eligibleShare), estimatedClicks, estimatedConfirmed,
    expectedNetYen: estimatedConfirmed * rewardYen - monthlyCostYen, observedConfirmedYen: null }
}



