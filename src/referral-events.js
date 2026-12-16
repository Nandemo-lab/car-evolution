// A8's ad HTML is immutable. Event dimensions are read from its wrapper;
// neither the landing URL nor any form/query text is sent to analytics.
import { isApprovedCarnextAttribution } from './carnext-attribution.js'

export function referralClickDetails(wrapper, clickTarget, pagePath) {
  const anchor = clickTarget?.closest?.('a[href]')
  if (!anchor || !wrapper.contains(anchor) ||
      !['valuation', 'usedCarSearch'].includes(wrapper.dataset.referral) ||
      wrapper.dataset.offer !== (wrapper.dataset.referral === 'valuation' ? 'vehicle-valuation' : 'used-car-stock-inquiry') ||
      !/^[a-z0-9_-]{1,40}$/.test(wrapper.dataset.partner ?? '') ||
      !/^(?:replacement-decision|purchase-decision|guide)$/.test(wrapper.dataset.placement ?? '') ||
      !/^(?:car-before-back-home|comparison-before-more|guide-decision)$/.test(wrapper.dataset.slot ?? '') ||
      !/^\/[a-z0-9/-]*\.html$/.test(pagePath ?? '')) return null
  // A related link accidentally placed in the ad wrapper is not a partner
  // click. Validate the actual supplied A8 anchor and its companion pixel.
  let creativeMat
  if (wrapper.dataset.partner.startsWith('a8_')) {
    try {
      const link = new URL(anchor.href)
      const pixel = new URL(wrapper.querySelector('img[src]')?.src)
      if (link.protocol !== 'https:' || link.hostname !== 'px.a8.net' || link.pathname !== '/svt/ejp' ||
          link.username || link.password || link.port || link.hash || link.searchParams.size !== 1 ||
          !link.searchParams.get('a8mat') || pixel.protocol !== 'https:' ||
          pixel.username || pixel.password || pixel.port ||
          pixel.hash || pixel.searchParams.size !== 1 ||
          !/^www\d+\.a8\.net$/.test(pixel.hostname) || pixel.pathname !== '/0.gif' ||
          pixel.searchParams.get('a8mat') !== link.searchParams.get('a8mat')) return null
      creativeMat = link.searchParams.get('a8mat')
    } catch { return null }
  }
  if (wrapper.dataset.referral === 'valuation' && !isApprovedCarnextAttribution({ pagePath,
    partner: wrapper.dataset.partner, placement: wrapper.dataset.placement, slot: wrapper.dataset.slot,
    mat: creativeMat })) return null
  return {
    name: wrapper.dataset.referral === 'valuation' ? 'click_vehicle_valuation' : 'click_used_car_search',
    parameters: { offer: wrapper.dataset.offer, partner: wrapper.dataset.partner, page_path: pagePath, placement: wrapper.dataset.placement,
      placement_slot: wrapper.dataset.slot },
  }
}

const precheckDestinations = new Set([
  '/trade-in-vs-separate-sale.html',
  '/voxy-80-used-check.html#replacement-cost-heading',
])

// Measure movement from an editorial decision into CarVista's own cost tools.
// Only fixed internal routes are accepted; no form values or query strings are
// included, and this never invokes or follows an affiliate link.
export function commerceJourneyClickDetails(link, pagePath) {
  if (link?.dataset?.commerceStep !== 'valuation-precheck' ||
      link.dataset.placement !== 'replacement-decision' ||
      !/^(?:car-before-back-home|comparison-before-more)$/.test(link.dataset.slot ?? '') ||
      !/^\/[a-z0-9/-]*\.html$/.test(pagePath ?? '')) return null
  const destination = link.getAttribute?.('href')
  if (!precheckDestinations.has(destination)) return null
  return {
    name: 'open_valuation_precheck',
    parameters: {
      page_path: pagePath,
      placement: link.dataset.placement,
      placement_slot: link.dataset.slot,
      destination,
    },
  }
}

// Two standalone comparison pages keep the approved creative in prerendered
// HTML. Their page scripts must attach the same click measurement as the
// shared comparison renderer; merely importing analytics does not do so.
export function bindStandaloneValuationEvents(root, pagePath, track, dimensions) {
  for (const wrapper of root.querySelectorAll('[data-referral="valuation"]')) {
    wrapper.addEventListener('click', event => {
      const click = referralClickDetails(wrapper, event.target, pagePath)
      if (click) track(click.name, { ...click.parameters, ...dimensions })
    })
  }
  for (const link of root.querySelectorAll('[data-commerce-step="valuation-precheck"]')) {
    link.addEventListener('click', () => {
      const click = commerceJourneyClickDetails(link, pagePath)
      if (click) track(click.name, { ...click.parameters, ...dimensions })
    })
  }
}

const purchaseTools = new Set([
  '/choose-two-vehicles.html',
  '/parking-clearance.html',
  '/trade-in-vs-separate-sale.html',
  '/used-car-condition-checklist.html',
  '/used-car-estimate-compare.html',
  '/first-year-car-cash-calendar.html',
  '/car-insurance-deductible-compare.html',
  '/sale-loan-balance-purchase-cash.html',
  '/new-vs-used-ownership-cost.html',
])

// Measure the editorial step before a purchase or sale decision. The URL's
// query (which can contain a selected vehicle) and all form values stay local.
// Valuation precheck links have their own event and must not be counted twice.
export function purchaseToolClickDetails(link, pagePath, pageOrigin) {
  if (!link?.getAttribute || link.hasAttribute?.('data-commerce-step') ||
      !/^\/(?:[a-z0-9/-]*\.html)?$/.test(pagePath ?? '')) return null
  const href = link.getAttribute('href')
  if (!href) return null
  try {
    const origin = new URL(pageOrigin)
    const destination = new URL(href, origin)
    if (destination.origin !== origin.origin || !purchaseTools.has(destination.pathname) ||
        destination.pathname === pagePath) return null
    const placementSlot = link.closest?.('.guide-actions') ? 'guide-actions' :
      link.closest?.('.comparison-cta') ? 'comparison-cta' : 'article-link'
    return {
      name: 'open_purchase_tool',
      parameters: { page_path: pagePath, destination: destination.pathname,
        placement: 'editorial', placement_slot: placementSlot },
    }
  } catch { return null }
}
