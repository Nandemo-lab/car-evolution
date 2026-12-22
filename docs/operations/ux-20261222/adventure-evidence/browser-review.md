# CarVista Phase3 adventure candidate: local-only browser QA
Candidate: staged-adventure-final-local; app SHA 4e3d7a066713fdb8d348ef6010ce50a0bc00eeb3.
Reference: immutable staged-phase2-local; original staged-base-local.

## Coverage and guard
- Chromium 158.0.8127.0, 390×844, all 1,018 canonical sitemap URLs. Four local workers; representative tests overlapped. 1,018 / 1,018 passed navigation, canonical, H1, stage visibility guard, noindex, document-width, eager image, local asset and JS error gates.
- Served from local exact stage: 12,184 GET responses (1,018 HTML, 4,922 JS, 2,229 CSS, 3,052 WOFF2, 702 WEBP, 22 JPG, 239 PNG), all external requests intercepted/aborted. 64 affiliate-pixel attempts aborted (54 www10, 4 www15, 6 www19 A8). No external requests permitted or ad clicks.
- Ad DOM: 64 actual/visible anchors; 58 managed roots; 128 disclosures visible; zero ad anchors in initial viewport. URL-level count, visible count, managed-root/disclosure pair checks unchanged vs both references. These are DOM observations, not paid impressions/conversions.
- 6 representative pages × 4 viewport sizes (375,390,430,1440) × 2 releases = 48/48 page gates; comparison interactions (generation selection, result image/spec, details collapse, swap, advanced filter, verified candidates and synthetic purchase costs) = 8/8. Home journeys at four widths × two releases = 8/8 passed search, keyboard navigation, year boundary, maker filter/reset, and direct compare CTA (old comparison-links grid vs new top shortcuts).

## Before/after metrics (same viewport, local DOM heuristics)
| Metric | Original | Phase2 | Phase3 |
|---|---:|---:|---:|
| Main DOM innerText chars | 2,038,165 | 1,939,063 | 1,939,077 |
| Scroll height total (px) | 4,227,292 | 3,879,936 | 3,948,365 |
| Scroll height median (px) | 3,876 | 3,533 | 3,610.5 |
| H1 position median (px) | 125 | 57 | 79 |
| Selected first-answer position median (px, 969 pairs) | 250 | 178 | 200 |
| Interactive controls below 44 px (heuristic total) | 574 | 496 | 496 |
| Lab LCP median (ms; see important caveat below) | 64 | 84 | 172 |
| Lab CLS median (short sample) | 0 | 0 | 0 |

Phase3 retained original-vs-redesign scroll reduction of 6.60%, but increased scroll vs phase2 by 1.76%; text virtually equal vs phase2. Main innerText is not literal rendered viewport text: select options can inflate it, particularly the parking simulator. First-answer selectors are heuristics and are absent on some types. The first-control metric mixes buttons, form fields and disclosures; comparing original vs phase3 is possible on 132 matched pages only and gives aggregate -37.35% (median 651→665.5). Do not conflate it with primary-task time.

Comparison hub at 390px: control position original 2,613→phase2 383→phase3 424 px; scroll 3,494→1,452→1,514 px. Additional 41/62 px relative to phase2 reflect the more expressive colored cards; primary selection remains above fold. Generation/purchase comparison tested at 4 widths. Home compare CTA moved to direct upper-page link (390px: phase2 existing lower link 5,352px; phase3 444px). Home search existing functionality, manufacturer filtering, year boundary results remain operable at all four widths.

Color spot check: solid category panel/text colors 10.14–12.50:1; final generation label alpha correction gives approx. 9.08:1 (model) and 8.29:1 (year), versus 4.15:1 and 3.86:1 previously. Image backgrounds not measured. No full WCAG or real user study.

## Performance limitation
Initial all-URL Phase3 LCP lab median was 172ms versus 84ms Phase2 and 64ms original; Phase3 used four workers and overlapped representative tests, so concurrency/load confounds comparison. No performance improvement or field CWV/CrUX claim is supported. Phase3 sampled CLS aggregate 0.448, median 0; one /about.html sample >0.1 (0.232). Follow-up single-worker, alternating release order, cold context, 390×844 250ms settle repeated 3× per page (42 samples, 42/42 gates passed). Page LCP medians Phase2→Phase3 (ms): home 188→212; about 120→160; comparison 200→264; VOXY 552→852; fixed comparison 328→360; parking 208→376; maintenance budget 156→172. All seven representative medians increased. While short local samples and host variance limit attribution, the same-setting check does not demonstrate performance improvement; performance optimization and further validation are recommended before public release. All 42 sampled CLS values were 0 (original parallel about outlier did not reproduce). User INP, real-user task time and 3/10/30s targets not validated.

## Evidence paths
- adventure-final-mobile/browser-pages.jsonl, browser-report.json
- adventure-final-vs-phase2/comparison.json, paired-pages.csv
- adventure-final-vs-original/comparison.json, paired-pages.csv
- adventure-final-representative/browser-report.json + before/after PNG
- adventure-final-home-verified/home-discovery-report.json + PNG
- adventure-contrast-check.json
- adventure-final-lab-retest/performance-summary.json and runs.jsonl (42 samples)

No production deploy, CI, paid service, external web/advertising request, or GitHub write was performed by reviewer.
