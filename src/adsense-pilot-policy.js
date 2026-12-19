// Offline advisory policy. Never loads AdSense, requests ads, or modifies a site.
const WIDTHS = [375, 390, 1440]
const SHA = /^[0-9a-f]{40}$/
const PATH = /^\/[a-z0-9/-]+\.html$/
export const ADSENSE_PILOT_LIMITS = Object.freeze({
  maxLayoutShift: 0.1, maxLcpIncreaseMs: 200, maxPages: 3
})
export function assessAdSensePilot(input = {}) {
  const reasons = []
  const {
    siteStatus, adsTxtStatus, publicAdsTxtMatches, accountActivated,
    sourceSha, ownerApproval, publishedPaths, affiliatePaths,
    heldPaths, observationPaths, excludedPaths, pages
  } = input
  if (siteStatus !== 'ready' || adsTxtStatus !== 'authorized' ||
      publicAdsTxtMatches !== true || accountActivated !== true)
    reasons.push('official-account-site-or-ads-txt-not-ready')
  const lists = [publishedPaths, affiliatePaths, heldPaths, observationPaths, excludedPaths]
  const listValid = v => Array.isArray(v) && v.every(p => typeof p === 'string' && (p === '/' || PATH.test(p)))
  if (!lists.every(listValid) || !publishedPaths?.length)
    reasons.push('path-inventory-incomplete')
  const selected = Array.isArray(pages) ? pages : []
  const paths = selected.map(p => p?.path)
  if (!selected.length || selected.length > ADSENSE_PILOT_LIMITS.maxPages ||
      !paths.every(p => typeof p === 'string' && PATH.test(p)) ||
      new Set(paths).size !== paths.length)
    reasons.push('pilot-page-list-invalid')
  if (typeof sourceSha !== 'string' || !SHA.test(sourceSha) ||
      ownerApproval?.sourceSha !== sourceSha ||
      ownerApproval?.placement !== 'single-inline-below-editorial-content' ||
      !listValid(ownerApproval?.paths) ||
      ownerApproval.paths.length !== paths.length ||
      !paths.every(p => ownerApproval.paths.includes(p)))
    reasons.push('exact-owner-approval-missing')
  if (lists.every(listValid)) {
    const blocked = new Set([...affiliatePaths, ...heldPaths, ...observationPaths, ...excludedPaths])
    for (const p of paths) {
      if (!publishedPaths.includes(p) || blocked.has(p)) reasons.push('path-not-eligible:' + p)
    }
  }
  for (const page of selected) {
    if (page?.editorialReviewed !== true || page?.placement !== 'single-inline-below-editorial-content' ||
        page?.adUnits !== 1 || page?.autoAds !== false)
      reasons.push('placement-review-incomplete:' + page?.path)
    const measurements = Array.isArray(page?.measurements) ? page.measurements : []
    const validMeasurement = m => m?.placeholderOnly === true && m?.baselineMeasured === true &&
      m?.externalAdRequests === 0 && m?.blocksInteraction === false && m?.horizontalOverflow === false &&
      Number.isFinite(m?.layoutShift) && m.layoutShift >= 0 &&
      m.layoutShift <= ADSENSE_PILOT_LIMITS.maxLayoutShift &&
      Number.isFinite(m?.lcpIncreaseMs) && m.lcpIncreaseMs <= ADSENSE_PILOT_LIMITS.maxLcpIncreaseMs
    if (measurements.length !== WIDTHS.length ||
        !WIDTHS.every(w => measurements.filter(m => m?.width === w && validMeasurement(m)).length === 1))
      reasons.push('offline-placeholder-evidence-incomplete:' + page?.path)
  }
  return {status: reasons.length ? 'hold' : 'manual-review-ready', reasons, activationPerformed: false}
}
