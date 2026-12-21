// Reviewed editorial routes: fixed 25/40, TANTO/KICKS 25/43,
// separate PRIUS ownership-cost 26/44, N-BOX inspection entry 26/45,
// VOXY/ROOX 28/48, and ROOMY/NOAH 30/52 existing editorial routes.
// The 2026-12-20 top-entry review remains the original 23/33 cohort; the
// later FREED and comparison-tool extensions and TANTO purchase/KICKS insurance routes each
// require their own actual release cohort; never broaden historical measurements.
// Keep in sync with docs/operations/affiliate-top-entry-review-20261220.json;
// no user input, query, fragment, affiliate URL or tracking identifier is sent.
const reviewedRoutes = new Map(Object.entries({
  "/n-box-jf1-zenki-kouki.html": [
    "/n-box-jf1-used-check.html",
    "/nbox-jf1-2015-turbo-slide-rear-seat-used.html",
    "/used-car-estimate-repair-warranty-total.html",
    "/car-loan-three-five-ten-year-ownership.html"
  ],
  "/tanto-la600s-zenki-kouki.html": [
    "/tanto-la600s-vs-la650s.html",
    "/used-car-estimate-repair-warranty-total.html",
    "/inspection-before-replacement-repair-or-sell.html"
  ],
  "/cx-5-kf-vs-km.html": [
    "/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html"
  ],
  "/cars/vezel.html": [
    "/used-car-estimate-repair-warranty-total.html"
  ],
  "/cars/kicks.html": [
    "/used-car-estimate-repair-warranty-total.html",
    "/used-car-delivery-cash-optional-insurance-loan.html"
  ],
  "/cars/n-box.html": [
    "/n-box-jf1-used-check.html",
    "/n-box-jf3-used-check.html",
    "/n-box-jf5-used-check.html"
  ],
  "/cars/corolla-cross.html": [
    "/corollacross-2026-z-adventure-exterior-used.html"
  ],
  "/cars/cx-5.html": [
    "/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html"
  ],
  "/cars/prius.html": [
    "/prius-30-50-used-check.html",
    "/prius-phv-2017-four-vs-2019-five-seat-used.html"
  ],
  "/cars/hustler.html": [
    "/car-tax-insurance-maintenance-budget.html"
  ],
  "/cars/vellfire.html": [
    "/seven-seat-compact-vs-minivan-total-budget.html"
  ],
  "/delica-mini-b3-vs-ba.html": [
    "/tanto-la650-delicamini-b3-used-family.html"
  ],
  "/vezel-ru-vs-rv.html": [
    "/used-car-estimate-repair-warranty-total.html"
  ],
  "/cars/delica-mini.html": [
    "/car-tax-insurance-maintenance-budget.html",
    "/tanto-la650-delicamini-b3-used-family.html"
  ],
  "/cars/sienta.html": [
    "/second-car-household-first-year-overlapping-cost.html",
    "/sienta-freed-family-compare.html"
  ],
  "/cars/spacia.html": [
    "/spacia-mk53s-used-check.html",
    "/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html"
  ],
  "/freed-gen1-vs-gen2.html": [
    "/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html",
    "/used-car-estimate-repair-warranty-total.html",
    "/freed-gb5-used-check.html"
  ],
  "/cars/freed.html": [
    "/freed-2024-seats-used-check.html",
    "/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html",
    "/sienta-freed-family-compare.html"
  ],
  "/vezel-2024-vs-2026.html": [
    "/used-car-delivery-cash-optional-insurance-loan.html"
  ],
  "/cars/n-one.html": [
    "/used-car-estimate-repair-warranty-total.html"
  ],
  "/cars/alphard.html": [
    "/alphard-30-2015-vs-2018-v6-eight-speed-used.html"
  ],
  "/cars/aqua.html": [
    "/aqua-nhp10-2011-l-vs-s-ff-used-value.html"
  ],
  "/choose-two-vehicles.html": [
    "/used-car-estimate-repair-warranty-total.html",
    "/inspection-before-replacement-repair-or-sell.html",
    "/car-tax-insurance-maintenance-budget.html",
    "/car-loan-three-five-ten-year-ownership.html"
  ],
  "/cars/forester.html": [
    "/car-tax-insurance-maintenance-budget.html"
  ],
  "/cars/raize.html": [
    "/used-car-delivery-cash-optional-insurance-loan.html"
  ],
  "/prius-30-vs-50.html": [
    "/car-loan-three-five-ten-year-ownership.html"
  ],
  "/voxy-60-vs-70.html": [
    "/used-car-estimate-repair-warranty-total.html"
  ],
  "/roox-b4-vs-bb.html": [
    "/used-car-estimate-repair-warranty-total.html",
    "/car-tax-insurance-maintenance-budget.html"
  ],
  "/cars/roomy.html": [
    "/used-car-estimate-repair-warranty-total.html",
    "/car-tax-insurance-maintenance-budget.html"
  ],
  "/noah-70-vs-80.html": [
    "/seven-seat-compact-vs-minivan-total-budget.html",
    "/noah-80-used-check.html"
  ]
}).map(([from, paths]) => [from, new Set(paths)]))

export function reviewedPurchaseRouteClickDetails(link, pagePath, pageOrigin) {
  const routes = reviewedRoutes.get(pagePath)
  if (!routes || !link?.getAttribute || link.hasAttribute?.('data-commerce-step')) return null
  const href = link.getAttribute('href')
  if (!href) return null
  try {
    const origin = new URL(pageOrigin)
    const destination = new URL(href, origin)
    if (!['http:', 'https:'].includes(origin.protocol) || destination.origin !== origin.origin ||
        destination.username || destination.password || !routes.has(destination.pathname) ||
        destination.pathname === pagePath) return null
    return { name: 'open_reviewed_purchase_route', parameters: {
      page_path: pagePath, destination: destination.pathname, placement: 'editorial',
      placement_slot: 'reviewed-purchase-route',
    } }
  } catch { return null }
}

// A fresh array prevents callers from mutating the browser allowlist.
export const REVIEWED_ROUTE_SCOPES=Object.freeze({fixed:'fixed-40',extension:'tanto-kicks-43',inspectionOwnership:'prius-ownership-44',inspectionEntry:'inspection-entry-45',olderFamilyEntry:'voxy-roox-entry-48',familyBudgetEntry:'roomy-noah-entry-52'})
const tantoExtension=new Set(['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html'])
export function reviewedPurchaseRoutePairs(scope=REVIEWED_ROUTE_SCOPES.extension) {
  const depth=Object.values(REVIEWED_ROUTE_SCOPES).indexOf(scope)
  if(depth<0)throw Error('Unknown reviewed route scope')
  return [...reviewedRoutes].flatMap(([source, destinations]) =>
    [...destinations].filter(destination=>{
      if(depth<5&&['/cars/roomy.html','/noah-70-vs-80.html'].includes(source))return false
      if(depth<4&&['/voxy-60-vs-70.html','/roox-b4-vs-bb.html'].includes(source))return false
      if(depth<3&&source==='/n-box-jf1-zenki-kouki.html'&&destination==='/car-loan-three-five-ten-year-ownership.html')return false
      if(depth<2&&source==='/prius-30-vs-50.html')return false
      if(depth<1&&((source==='/tanto-la600s-zenki-kouki.html'&&tantoExtension.has(destination))||
        (source==='/cars/kicks.html'&&destination==='/used-car-delivery-cash-optional-insurance-loan.html')))return false
      return true
    }).map(destination=>({source,destination})))
}
