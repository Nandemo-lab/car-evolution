# Reviewed purchase-route destination classification (2026-12-21 JST)

Status: independent development only; no production deployment or change in ad placement. Reuses the existing three GA4 aggregate requests and exact canonical-host filters. No additional scheduled task, network call, ad test click, or CI requested.

The baseline is `carvista-1018-64-20261220` (`DAILY_AD_GROUPS`). The breakdown uses the reviewed route scope associated with each measurement-release reference:

| Route scope | Routes to reference inventory | Outside reference inventory |
| --- | ---: | ---: |
| fixed-40 | 39 | 1 |
| tanto-kicks-43 | 42 | 1 |
| prius-ownership-44 | 42 | 2 |
| inspection-entry-45 | 42 | 3 |

For 45 routes, 4 target the CARNEXT reference inventory, 29 Gulliver and 9 Insweb. Three target the ownership-cost guide, outside the frozen inventory and the separately prepared, not-yet-approved Rakuten 65th-slot candidate. Do not count the latter as an active ad destination.

The output `destinationBreakdown` adds reference-based route counts and internally reconciled click-event counts for each class and each partner. It suppresses click totals unless the canonical page/base/joint reports pass the existing completeness and reconciliation checks. Absent rows remain null, including partner rows. The reference inventory and release are not authenticated by the aggregator; use independently verified matching production evidence. Internal click events are not arrival confirmations, ad impressions, ad clicks, or conversion attribution. Do not translate them into revenue or causal lift. No current measured clicks were added by this implementation.

Next: collect post-release complete 7-/28-day data under the exact actual scope, compare internally reconciled route clicks with independently obtained GA4 ad-page PV, view/click events, and A8 settlement, and prioritize actual low-exposure high-intent destinations. Do not broaden the 64-slot observation to a 65-slot cohort without distinct deployment and verified observation evidence.

Local targeted regression: 45/45 (reviewed route KPI/events, canonical GA4 ad observation and free Google KPI), 3 new tests. No external requests.

### Existing VOXY/ROOX comparison entrance coverage
The already acquired GA4 page report (2026-11-22–12-19, as observed 12/20; not confirmed settled) shows 15 PV for `/voxy-60-vs-70.html` and 14 PV for `/roox-b4-vs-bb.html`. The two existing published paths are in the 1,018-path pinned inventory and outside the 27 SEO locks. Reviewed candidate data already links from VOXY to the used-car estimate/repair/warranty guide and from ROOX to that guide and the annual ownership/insurance budget guide. Their editorial destinations are relevant to existing purchase decisions, and their three links require no page-copy change, new ad, or new URL. Extend only the independent event allowlist and post-release aggregation identity `voxy-roox-entry-48`, 28 sources / 48 pairs. The exact previous 40/43/44/45 cohorts remain unchanged.

Reference-64 classifications for 48 routes: 45 inside (CARNEXT 4, Gulliver 31, Insweb 10), three outside. The three added routes account for no actual measured event yet. Test fixtures check presence of the existing text links, rejection of advertiser URLs and duplicate commerce event, canonical filtering and no retroactive inclusion. Guarded staged browser fixture now supports the explicit 48-pair scope (56 page/viewport visits and 96 synthetic internal clicks expected; not executed, browser runtime unavailable). Do not start a new CI for this work. Existing published 64 placements, 25 held paths and SEO observations stay unmodified; future approval required for publication. No actual advertisement request or click.

### Exact source-cohort conflict guard (2026-12-21)
Compared GitHub source `src/reviewed-purchase-route-events.js` at current recorded production `c8c691e7fc47df0e4b6baa8b8884818553fa29d0` (23 sources / 33 pairs), fixed candidate `7f541b8054e04752da6924e9f15b6b2e7e9e6797` (25 / 40, exact pair-set match to the existing fixed filter), and independent `ac26d028925c4f96926db50c59da5def3f9ffb62` (28 / 48; source bytes match the working copy). Reject the historical 33-pair source for the 40+ measurement report and reject conflicting scope labels for the other two known exact SHAs before sending any Google request. Reject zero/noncanonical run identifiers. Treat unsafe aggregate integer sums as incomplete rather than publish apparently reconciled data. Source-scope consistency is not deployment authentication: even a matching SHA/scope still requires independently verified actual release day and run ID. No correction date or measurement result is asserted. Targeted regression suite 99/99, including three new regressions; no external requests or new CI. No production or fixed-source change.
