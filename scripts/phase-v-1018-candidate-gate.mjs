import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { hasIndividualEvidence } from './phase-q-wave5-select.mjs'

export const baselineDigest = '99bbd3b0cf2c9ce6819fc18d0f635726f140a2e0b271efe43a852c7bbc41ae6e'
export const reviewedTerms = Object.freeze({
  "/rex-2026-g-z-hybrid-4wd-choice.html": [
    "2,006,400円",
    "2,654,300円",
    "291,500円"
  ],
  "/ascent-2026-japan-touring-parking.html": [
    "7,700,000円",
    "1,930",
    "2,060kg",
    "申込期間を終了"
  ],
  "/noah90-sienta10-efour-seven-garage-family.html": [
    "722,000円",
    "高さ25mm超過",
    "1.04万円"
  ],
  "/nbox-jf5-spacia-mk94-family-cargo.html": [
    "440〜630 mm",
    "174,900円",
    "HYBRID X"
  ],
  "/vezel-rv-cx5-kf-stroller-cargo.html": [
    "110,000円",
    "3,234,000円",
    "3,553,000円"
  ],
  "/nbox-jf5-delicamini-ba-daytrip.html": [
    "60mm不足",
    "145mm不足",
    "520,300円"
  ],
  "/spacia-mk94-wagonr-smile-parking.html": [
    "各412.5mm",
    "乗降可能とは断定できません"
  ],
  "/wagonrsmile-none-jg3-door-choice.html": [
    "180,400円",
    "1,889,800円",
    "比較手順の仮定"
  ]
})
export const reviewedPaths = Object.freeze(Object.keys(reviewedTerms))
export const withheldPaths = Object.freeze([
  "/cx5-kf-2017-feb-aug-safety.html",
  "/noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html",
  "/tanto-la650-2019-x-vs-x-turbo-ff.html",
  "/tanto-la650-2019-l-safety-vs-delete.html",
  "/move-la150-2014-lsa-vs-xsa-2wd-used.html",
  "/roomy-thor-2024-vs-2026-smart-assist-cyclist.html",
  "/move-la850-2025-x-vs-g-parking-hold.html",
  "/tanto-la650-2025-x-limited-dual-power-door.html",
  "/replacement-sale-offer-range.html",
  "/sale-loan-balance-purchase-cash.html",
  "/first-year-car-cash-calendar.html",
  "/car-insurance-deductible-compare.html",
  "/new-vs-used-ownership-cost.html",
  "/used-car-repair-history-display-check.html",
  "/used-car-mileage-meter-replacement-check.html",
  "/used-car-recall-status-before-purchase.html",
  "/used-car-contract-cancellation-timing.html",
  "/used-car-recycling-fee-estimate-check.html",
  "/move-la850-2025-l-vs-x-slide-door.html",
  "/move-la850-2025-vs-2026-smart-assist-bicycle.html",
  "/tanto-la650-2026-daily-tool-vs-funcross-accessories.html",
  "/tanto-la650-2022-vs-2026-smart-assist-crossroad.html",
  "/tanto-2022-funcross-vs-custom.html"
])
const canonicalSet = a => JSON.stringify([...a].sort())
export function validateNextScope({livePaths,candidatePaths,selection,candidateSha}) {
  const digest = createHash('sha256').update([...livePaths].sort().join('\n')+'\n').digest('hex')
  if (!/^[a-f0-9]{40}$/.test(candidateSha) || selection.version!==1 ||
      selection.releaseType!=='staged-expansion-1018' || selection.sourceCandidateSha!==candidateSha ||
      selection.baselineUrlCount!==1010 || selection.baselineSha256!==baselineDigest ||
      selection.candidateCount!==1041 || selection.targetCount!==8 ||
      selection.approvalState!=='OWNER_APPROVAL_REQUIRED' || selection.publicationPerformed!==false ||
      livePaths.length!==1010 || new Set(livePaths).size!==1010 || digest!==baselineDigest ||
      candidatePaths.length!==1041 || new Set(candidatePaths).size!==1041 ||
      !Array.isArray(selection.selected) || canonicalSet(selection.selected.map(x=>x.path))!==canonicalSet(reviewedPaths) ||
      !Array.isArray(selection.deferred) || canonicalSet(selection.deferred)!==canonicalSet(withheldPaths))
    throw Error('1018 source, fixed eight additions, or exact 1010 baseline mismatch')
  const live=new Set(livePaths), candidate=new Set(candidatePaths)
  if (livePaths.some(p=>!candidate.has(p)) ||
      canonicalSet(candidatePaths.filter(p=>!live.has(p)))!==canonicalSet([...reviewedPaths,...withheldPaths]) ||
      reviewedPaths.some(p=>live.has(p)) || withheldPaths.some(p=>live.has(p)))
    throw Error('1018 candidate partition changed')
  return {live, candidate}
}
export async function verifyNextEvidence({dist,livePaths,candidatePaths,selection,candidateSha}) {
  const {live,candidate}=validateNextScope({livePaths,candidatePaths,selection,candidateSha})
  for (const path of reviewedPaths) {
    const html=await readFile(join(dist,path.slice(1)),'utf8')
    await assertSelectionBoundary({dist,path,html,candidateSet:candidate})
    if (!hasIndividualEvidence(assessWave2Page(path,html,live))) throw Error(path+': existing individual evidence gate failed')
    if (!reviewedTerms[path].every(term=>html.includes(term))) throw Error(path+': reviewed official/decision facts changed')
  }
}
