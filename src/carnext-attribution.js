import { isProgramStopped } from './affiliate.js'
// Measurement allowlist for the six OWNER-approved Carnext placements.
// It does not render or enable an ad. A new creative or placement requires
// separate review before its clicks can be attributed to this campaign.
export const approvedCarnextPartner = 'a8_s00000014380003'
export const approvedCarnextMat = '4BGVY4 36WOJ6 32YG HYFLU'

export const approvedCarnextSlots = Object.freeze({
  '/cars/noah.html': 'car-before-back-home',
  '/cars/voxy.html': 'car-before-back-home',
  '/cars/tanto.html': 'car-before-back-home',
  '/noah-80-vs-90.html': 'comparison-before-more',
  '/voxy-80-zenki-kouki.html': 'comparison-before-more',
  '/tanto-la600s-vs-la650s.html': 'comparison-before-more',
})

export function isApprovedCarnextAttribution({ pagePath, partner, placement, slot, mat }) {
  return !isProgramStopped('valuation') && Object.hasOwn(approvedCarnextSlots, pagePath) &&
    approvedCarnextSlots[pagePath] === slot &&
    partner === approvedCarnextPartner &&
    placement === 'replacement-decision' &&
    mat === approvedCarnextMat
}
