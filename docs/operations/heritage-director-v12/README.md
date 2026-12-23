# CarVista HERITAGE D v12 — creative direction / release evidence

## Fixed candidate

- Source branch: `ux/20261223-heritage-director-v12`
- Source SHA: `cbcc232f3c577c2c4915adf2d562c230eef60d8c`
- The evidence commit is not the source candidate.
- Local static stage: 1,018 published URLs, 25 deferred routes return 404, 1,596 payload files; source pin and payload digest recorded.
- OWNER-only preview v3: https://carvista-heritage-refinement-preview.daichiiii-24.chatgpt.site
- Production, main, protected workflow, DNS, ads agreements and indexing were not changed. No paid CI, no added charges.

## Creative director decision

The site is a vehicle discovery experience, not a styled database. Preserve text, data, vehicle photos, illustration, D navy/lime palette and current business purpose. Use vehicle images to make change over time observable; use the existing search/compare tools to support actual decisions. Prioritize light native interactions rather than an animation for its own sake.

- Home: original photos enlarged, chronological single-view mobile / comparative desktop mode, explicit years, native swipe/keyboard, uniform reversible 1.95× detail zoom, clear discovery entry. Existing maker catalogue of 43 vehicles preserved; visual maker grouping.
- Vehicle: wide desktop image-led layout; selected generation, timeline and existing detail data close together. Pre-render matching runtime title/body/image to stabilize first view, keep static fallback when module fails.
- Articles: 907 native expandable section indexes using existing headings; add anchors, never rewrite original articles.
- Comparison: mobile comparison image brought from y684 to y523 in reviewed example; common detail and selection controls, close/escape and keyboard support.
- Parking: initial 61 options, full data retained. Original calculations retained; 2×2 result layout. Actual example values 305 / 770 / 385 / 105 mm.
- Route-specific inline CSS pruning; no external libraries or new illustrations. Motion reduced setting respected.
- 27 SEO observation-locked pages remain byte-identical; all 25 deferred pages remain isolated. Only eligible 991 pages receive new design. Existing shared images/fonts/SEO/ad anchors retained in actual production candidate. Preview-only noindex, external navigation/network guard, unused/OG-only 89 files pruned only for private preview capacity.

## Independent review

Three separate AI role specialists, not outside human consultants. Actual isolated Chromium, independent ratings, no score inflation. See review-scores.json, independent logs and screenshots. v7 79/82/80 -> v10 87/88/90 -> v11 90/90/89 -> v12 **90/90/90**. All ten items 9 each for each reviewer. v11 review found deliberate slow successful script loading CLS 0.1736; fixed via DOMContentLoaded/error recovery in v12. v12 delayed successful loads measured desktop 0.02186–0.02265 and mobile 0.02681–0.02713. Forced module failure restores static fallback, but temporary layout shift up to 0.32109 may occur; no claim of universal CLS success. Actual field LCP, INP, physical iOS/screen reader usability and real visitor exploration behavior are not measured.

## Release authorization

Local stage and preview only. Production admission **HOLD**: prior protected candidate pin is not v12; main and development source are intentionally divergent, so no blind merge, hash substitution or reused receipt. Final OWNER smartphone approval, exact protected stage artifact and admission, fresh production/rollback/ad/CI free-tier checks and approved release job required before deployment. See formal-release-readiness.json.

## Final candidate regression checks

- Exact source build and complete quality gate: 1,610/1,610 automated tests; audit process exit 0.
- HTTP 1,043/1,043 (1,018 public pages + 25 deferred 404).
- Mobile Chromium 390px: 1,018/1,018; 64/64 visible ads; no external calls allowed/ad clicks. First sweep was impacted by browser resource crash; 459 individually verified successful results retained and remaining 559 rechecked with fresh browser batches. All passed.
- Representative operations 375, 390, 430, 1440: 40/40.
- Preview v3 saved and private deployment succeeded, owner-only audited; local exact preview 7/7 (noindex/CSP/no horizontal overflow/no external requests allowed).
- Eligible 991 staged pages vs preceding v5: inline CSS 12,144,392 → 10,346,196 bytes (-14.8%); gzip HTML 11,542,240 → 11,288,666 bytes (-2.2%). Compared with initial D, gzip HTML is approximately 1.04% larger with added functional controls and index.
- Performance: 42 cold local Chromium samples, seven routes × three repetitions × two builds. Median LCP v5→v12: home 644→576ms, about 544→528, vehicle 2008→1916, parking 596→520, compare 448→612, fixed comparison 704→1152, budget article 340→464. 4 faster/3 slower; all 42 passed page gate, max normal CLS 0.00095 in this lab. Variable host and local file-backed requests mean these are local measurements, not a conclusion of universal real-network speed improvement. A subsequent element diagnostic observed the same tag types (H1, SPAN, P) in the three slower routes; arbitrary image-candidate change is not proven. The repeated fixed comparison and budget article measurements still showed increases, while custom compare improved. Final live admission remains HOLD.

- Desktop Chromium 1440px: 1,018/1,018 passed route checks, 64/64 visible ad anchors, external requests allowed 0/ad clicks 0. Original full sweep driver crashed after 819 successes without saving per-route rows; all 1,018 were independently rerun with fresh browser batches. Both complete ledgers stored.
- Full-sweep CLS diagnostic (separate from route-pass gate): 13 initial outliers >0.1 (1 mobile, 12 desktop). Sequential fresh-context rerun of all 13 on both baseline/v12 twice (52 samples): mobile Elgrand 0/0 in both; desktop checklist existing 0.13264→0.12093/0.11918; 11 SEO-locked vehicle pages exact HTML, same sequential CLS as baseline (10 still >0.1, Roox 0.09849). No reproducible CLS regression on those 13; existing locked or checklist issues remain. No claim of universal CLS compliance. See cls-recheck.json and lcp-element-diagnostic.json.
- Final design/route regression: PASS. Formal production admission: HOLD due protected release path, real network speed unverified and fixed-comparison/budget-article local LCP regression, final OWNER acceptance. Do not publish or represent the complete production gate as passed.
