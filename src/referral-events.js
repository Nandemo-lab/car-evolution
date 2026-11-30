// A8's ad HTML is immutable. Event dimensions are read from its wrapper;
// neither the landing URL nor any form/query text is sent to analytics.
export function referralClickDetails(wrapper, clickTarget, pagePath) {
  const anchor = clickTarget?.closest?.('a[href]')
  if (!anchor || !wrapper.contains(anchor) ||
      !['valuation', 'usedCarSearch'].includes(wrapper.dataset.referral) ||
      !/^[a-z0-9_-]{1,40}$/.test(wrapper.dataset.partner ?? '') ||
      !/^(?:replacement-decision|purchase-decision|guide)$/.test(wrapper.dataset.placement ?? '') ||
      !/^\/[a-z0-9/-]*\.html$/.test(pagePath ?? '')) return null
  return {
    name: wrapper.dataset.referral === 'valuation' ? 'click_vehicle_valuation' : 'click_used_car_search',
    parameters: { partner: wrapper.dataset.partner, page_path: pagePath, placement: wrapper.dataset.placement },
  }
}
