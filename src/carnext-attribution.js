import { isProgramStopped } from './affiliate.js'
import {approvedCarnextPartner,approvedCarnextMat,approvedCarnextSlots} from './carnext-attribution-scope.js'
export {approvedCarnextPartner,approvedCarnextMat,approvedCarnextSlots} from './carnext-attribution-scope.js'

export function isApprovedCarnextAttribution({ pagePath, partner, placement, slot, mat }) {
  return !isProgramStopped('valuation') && Object.hasOwn(approvedCarnextSlots, pagePath) &&
    approvedCarnextSlots[pagePath] === slot &&
    partner === approvedCarnextPartner &&
    placement === 'replacement-decision' &&
    mat === approvedCarnextMat
}
