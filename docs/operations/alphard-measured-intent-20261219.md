# Alphard measured search-intent follow-up — 2026-12-19 JST
Status: independent source-only development; not included in the frozen 64-slot candidate d1e6eb6; do not run production or full CI for this branch alone.
Target /cars/alphard.html, official GSC property https://carvista.jp/.
- 2026-09-18–12-16 90d: 7 clicks / 366 impressions / 1.9% CTR / position 10.8.
- 2026-11-19–12-16 28d: 5 clicks / 232 impressions / 2.2% CTR / position 10.8.
- Query examples from GSC: アルファード 10系 20系 30系 40系 違い 0/12 position 8.1; アルファード 10系 20系 30系 0/6 position 8.8; アルファード 20 30 40 0/4 position 7.0. Low sample, no uplift claim.
- Changes: type certificate → generation → propulsion → seating → purchase cost flow; explicit 45W distinction, HEV/PHEV seats; promote existing generation comparison links. Metadata, link inventory, vehicle dataset, images, routes unchanged.
- Toyota official source checked: https://toyota.jp/pages/contents/request/webcatalog/alphard/alphard_main_202512.pdf (2025-12 specification); PHEV introduced 2025-01-31 per manufacturer launch. Do not extrapolate to all grades, years or markets.
- Source-only local Node assertions passed: untouched remainder deep-equal, link inventory unchanged, reordered comparisons, all guide paths in frozen candidate sitemap, type/seat/source facts present.
- Before integration, verify quickGuide external source link rendering, smartphone, all source generator consistency and full release gates on final candidate. Do not include this work in the active production approval.
- On eventual publication, record actual deployment date; observe 28 complete days vs the prior aligned 28 days, same URL and query filters, device split if sufficient. Do not change title/description or make uplift claims before observing results. 
