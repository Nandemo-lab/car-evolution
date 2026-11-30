// A8's ad HTML is immutable. Event dimensions are read from its wrapper;
// neither the landing URL nor any form/query text is sent to analytics.
export function referralClickDetails(wrapper, clickTarget, pagePath) {
  const anchor = clickTarget?.closest?.('a[href]')
  if (!anchor || !wrapper.contains(anchor) ||
      !['valuation', 'usedCarSearch'].includes(wrapper.dataset.referral) ||
      !/^[a-z0-9_-]{1,40}$/.test(wrapper.dataset.partner ?? '') ||
      !/^(?:replacement-decision|purchase-decision|guide)$/.test(wrapper.dataset.placement ?? '') ||
      !/^(?:car-before-back-home|comparison-before-more|guide-decision)$/.test(wrapper.dataset.slot ?? '') ||
      !/^\/[a-z0-9/-]*\.html$/.test(pagePath ?? '')) return null
  // A related link accidentally placed in the ad wrapper is not a partner
  // click. Validate the actual supplied A8 anchor and its companion pixel.
  if (wrapper.dataset.partner.startsWith('a8_')) {
    try {
      const link = new URL(anchor.href)
      const pixel = new URL(wrapper.querySelector('img[src]')?.src)
      if (link.protocol !== 'https:' || link.hostname !== 'px.a8.net' || link.pathname !== '/svt/ejp' ||
          !link.searchParams.get('a8mat') || pixel.protocol !== 'https:' ||
          !/^www\d+\.a8\.net$/.test(pixel.hostname) || pixel.pathname !== '/0.gif' ||
          pixel.searchParams.get('a8mat') !== link.searchParams.get('a8mat')) return null
    } catch { return null }
  }
  return {
    name: wrapper.dataset.referral === 'valuation' ? 'click_vehicle_valuation' : 'click_used_car_search',
    parameters: { partner: wrapper.dataset.partner, page_path: pagePath, placement: wrapper.dataset.placement,
      placement_slot: wrapper.dataset.slot },
  }
}
