# CarVista 2026-12-22 — UI/UX emergency renewal, phase 1

**HOLD / not a release candidate.** Separate branch from verified production record `c8c691e7fc47df0e4b6baa8b8884818553fa29d0`. The operational main was `b90c7a019c8d11535f6988ff46c7aee8fde6f3d4` and lacks the comparison source at that ref; do not merge this branch wholesale into main or the fixed source `7f541b8054e04752da6924e9f15b6b2e7e9e6797`. Rebase/integrate only the verified UX changes into a new combined candidate later; no changes to existing protected workflow, deployments, schedule, DNS, ads configuration, images, SEO registry, or CI budget. No paid action.

## Implementation
- Comparison hub: reduced static introduction, mode anchors before the original selection controls, two columns, retains generation/grade/3-candidate state, legacy hash/query sharing, form identifiers and calculation algorithms; opens advanced purchase filters on demand, images and sourced numeric differences precede details. JS syntax checked; runtime not certified.
- Opt-in Vite post HTML plugin + scoped CSS: exactly pinned public route manifest, excludes the 27 SEO locks by default and any nonbaseline/held pages. Content-aware treatments for guides, calculators, cost, vehicles, comparisons, directory and reference pages. Existing ad placements not moved into collapsible blocks. All original source links, image URLs, title/canonical/JSON-LD unchanged in the static mirror.
- Calculator forms move as whole sections after the existing answer if intervening sections are static and contain no ads or controls. Four additional exact headings accepted after individual HTML inspection. Existing table/data/ID/conditions remain in source. 1 remaining >800 character pre-form page is SEO-locked VOXY gas/hybrid, excluded from default candidate.
- Exact recurring editorial notices only are rewritten; no indiscriminate text removal. Manufacturer link-bearing one-anchor template retains anchor markup exactly. Official references and long vehicle-related link lists open on demand; no inventing car specifications or images.
- Lightweight native meters in 158 unlocked pages (650 initially visible meters at offline HTML count) when two numeric values have the identical unit, or the same explicit fuel cycle and no PHEV/EV ambiguity. A legend states row-max comparison (not actual size). Values, units and source links remain.
- Data-only locked preview manifest records the 27 separately generated static HTML preview hashes. Run offline generator to regenerate independent review output; never route that output into production.

## Evidence (all 1,018)
- `page-metrics-1018.csv`: each public path, type, lock, text/paragraph/duplicate/visual/form-position counts and remaining review flags.
- `page-hashes-1018.csv`: reproducible before/after byte digests, including locks.
- `summary.json`: automated gate and kind groups, limitations and metrics.
- `locked-preview-manifest.json`: review-only preview digests; default lock bytes unchanged.
- `editorial-seo-review.md`: independent editorial/SEO review with cross-review.

Static mirror results: GET + parse 1,018/1,018, candidate 991 changed and 27 byte-identical, no URL difference, source linkset/image URL set/title/canonical/JSON-LD difference zero; no static affiliate marker or disclosure difference (managed roots 58/58, static explicit affiliate anchors 3/3; not a count of all 64 dynamically generated ad slots). Static gate PASS. No advertisement assets, JavaScript, tracking pixels or ad clicks were executed by this capture.

Compare hub static main 1,266→486 characters (initial 1,266→262); main text before first form 1,041→45. Other examples: tax/insurance/maintenance 2,632→480; 3/5/10-year loan ownership 2,474→495; repair-or-sell 1,763→369. Across all pages initial source chars decline, but total full source text preserved almost entirely. See exact group totals in summary. The 30–50% redundant-content reduction target is not yet independently measured or demonstrated for every page; do not equate closed-details with deletion. 106 static no-image/table/figure candidates, 87 pages with empty/missing image alt candidates, and remaining long/duplicate flags require individually prioritized editorial and browser QA; do not automatically add images/alt text without checking their purpose.

## Independent review (three separate AI review workers, not human specialists)
1. Senior web designer: hierarchy, restrained black/gold style, consistent alignment, image comparison.
2. UI/UX: action first, result before evidence, retain return/share state.
3. Mobile product designer: two compact choices, 44px control target, 375/390/430/desktop layout, no accidental sideways overflow.
4. First-time buyer: clear modes, year/grade/drive context, avoid pretending missing values are zero.
5. Information/editorial design: short answer then tool, source/details, preserve useful tables.
6. Automotive editor: validated specs, units/measurement cycle, honest image scale, actual quote conditions.
7. SEO: 1,018 exact paths, canonical/meta/linksets/JSON-LD and 27 protected pages; no unsupported ranking claims.
8. CRO: clear primary action, no ads before task, no ad click requests, preserve dynamic root and advertising disclosures.
Cross-review outcome: no blanket collapses/shortening, no generic new graphics; use exact data and keep important qualifiers nearest result. AI reviewers performed static HTML and code analysis, not real-user or human expert tests.

## Reproduction, no CI or deployment
Local offline tests: `node --test tests/ux-renewal.test.js`; `node --check src/compare-your-cars.js`; `python scripts/ux-audit/test-verify-ux.py` (lxml installed in analysis environment). Fetch script requires a fresh retained sitemap from the pinned public origin and validates 1,018 count; only read-only HTML GETs, max 6 concurrent. To reproduce:
```sh
curl -fsS https://carvista.jp/sitemap.xml -o scripts/ux-audit/sitemap.xml
python scripts/ux-audit/fetch_public_html.py
python scripts/ux-audit/analyze_public_html.py
node scripts/ux-offline-candidate.mjs scripts/ux-audit/raw scripts/ux-audit/candidate scripts/ux-audit/locked-preview
python scripts/ux-audit/analyze_public_html.py --html-root scripts/ux-audit/candidate --output-dir scripts/ux-audit/candidate-metrics
python scripts/ux-audit/verify-ux.py
python scripts/ux-audit/compare_audits.py scripts/ux-audit scripts/ux-audit/candidate-metrics --out scripts/ux-audit/static-delta --require-lock-html-equality
```
Do not commit raw/output HTML mirror or use it as deployment artifacts. Use actual repo source build and full release QA. The mirror applied final code to downloaded rendered HTML and swapped only the comparison hub static main; it did not execute the modified comparison JS or produce Vite assets. Runtime/form correctness and shared asset hashing are open.

## Required release gates
- Exact fresh repository build, existing test suite and protected original build/output route/held/SEO-lock/64-ad gate; check dynamic bundle hashes referenced by locks, not just static before/after.
- Actual guarded browser screenshot before/after for 375/390/430/desktop; no advertising traffic; current local Chromium wrapper exists but binary is absent (`/usr/lib/chromium/chromium`), source checkout also unavailable as git transport failed TLS; no fabricated screenshots. No funds spent or CI run initiated.
- Browser interaction test: native selectors, grade choices, swap, shared query/hash, purchase filters, max three candidates, unknown conditions and PHEV, fuel eligibility, yearly costs, stale results, keyboard/touch focus, details disclosure, mobile fixed controls, horizontal overflow and ad visibility. Screenshots measured before/after with identical conditions.
- Actual LCP, CLS and interaction performance (lab conditions disclosed; field INP when real field data available), browser scroll pixel and top-of-screen results; 3/10/30-second user comprehension tests are targets only. Accessibility real interaction and image alt review. Complete individual residual long page work and prioritize useful cost/dimension/seat diagrams; do not claim this phase is a finished redesign.
- Verify existing 25 held paths never publish, 27 SEO locks remain untouched even by shared compiled assets, 64 ad slots original placement conditions preserved and no ad request in QA; no new ad contracts. Do not start paid CI or perform deployment without OWNER release approval. Stage safe code and evidence only.
