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
