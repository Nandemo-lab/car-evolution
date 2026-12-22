# CarVista 2026-12-22 — UI/UX emergency renewal, phase 1

**HOLD / phase-1 source and offline staging verified; browser and editorial completion gates remain open.** Separate branch from verified production record `c8c691e7fc47df0e4b6baa8b8884818553fa29d0`. The operational main was `b90c7a019c8d11535f6988ff46c7aee8fde6f3d4` and lacks the comparison source at that ref; do not merge this branch wholesale into main or the fixed source `7f541b8054e04752da6924e9f15b6b2e7e9e6797`. Rebase/integrate only the verified UX changes into a new combined candidate later; no changes to existing protected workflow, deployments, schedule, DNS, ads configuration, images, SEO registry, or CI budget. No paid action.

## Implementation
- Comparison hub: reduced static introduction, mode anchors before the original selection controls, two columns, retains generation/grade/3-candidate state, legacy hash/query sharing, form identifiers and calculation algorithms; opens advanced purchase filters on demand, images and sourced numeric differences precede details. JS syntax and existing/added unit tests passed; hydrated browser runtime not certified.
- Opt-in Vite post HTML plugin + scoped CSS: exactly pinned public route manifest, excludes the 27 SEO locks by default and any nonbaseline/held pages. Content-aware treatments for guides, calculators, cost, vehicles, comparisons, directory and reference pages. Existing ad placements not moved into collapsible blocks. All original source links, image URLs, title/canonical/JSON-LD unchanged in the static mirror.
- Calculator forms move as whole sections after the existing answer if intervening sections are static and contain no ads or controls. Four additional exact headings accepted after individual HTML inspection. Existing table/data/ID/conditions remain in source. 1 remaining >800 character pre-form page is SEO-locked VOXY gas/hybrid, excluded from default candidate.
- Exact recurring editorial notices only are rewritten; no indiscriminate text removal. Manufacturer link-bearing one-anchor template retains anchor markup exactly. Official references and long vehicle-related link lists open on demand; no inventing car specifications or images.
- Lightweight native meters in 158 unlocked pages (650 initially visible meters across 157 pages in the actual built HTML) when two numeric values have the identical unit, or the same explicit fuel cycle and no PHEV/EV ambiguity. A legend states row-max comparison (not actual size). Values, units and source links remain.
- Data-only locked preview manifest records the 27 separately generated static HTML preview hashes. Run offline generator to regenerate independent review output; never route that output into production.

## Evidence (all 1,018)
- `page-metrics-1018.csv`: each public path, type, lock, text/paragraph/duplicate/visual/form-position counts and remaining review flags.
- `page-hashes-1018.csv`: actual build before/after byte digests, including locks.
- `staged-html-hashes-1018.csv`: before/after byte digests from actual guarded local stage packages.
- `actual-build-and-stage.json`: build and stage test receipt, source hashes, static advertising counts, asset checks and limitations.
- `summary.json`: automated gate and kind groups, limitations and metrics.
- `locked-preview-manifest.json`: review-only preview digests; default lock bytes unchanged.
- `editorial-seo-review.md`: independent editorial/SEO review with cross-review.

**Actual build and guarded local stage results** (app source `c82e4326e0683e7522b39178c9079933406c4663`): read-only GET + parse 1,018/1,018. Exact GitHub archive acquired and CRC checked (3,689 entries); final changed source blobs verified against GitHub. Both production baseline and candidate built locally; final `npm run build` exit 0, 1,600 Node tests passed/0 failed (including 12 new UX tests), all existing quality gates passed, 0 site audit warnings. Python audit verifier tests 10/10. Existing content floor and tests were not weakened. Actual built candidate modified 991 public pages; 27 SEO locks and 25 held raw HTML byte-identical, 390 locked direct asset references unchanged, all retained non-HTML assets byte-identical; only the comparison entry bundle replaced. Raw build sitemap is 1,043, not deployable as-is. Existing production-repair stage packager successfully built both variants offline: stage sitemap 1,018, byte-identical to live and baseline stage, all 25 held HTML absent, 27 SEO lock HTML byte-identical, 404/visibility guard identical, no added path. Static gate PASS for actual built and staged 1,018 pairs; no URL/title/canonical/JSON-LD/linkset/image-set or static disclosure/root difference. Existing affiliate gate: 6 legacy + 58 managed = 64 static placement paths, no errors; actual hydrated ad visibility not tested. No publication, indexing, ad requests or clicks.

Compare hub static main 1,266→992 characters (initial 1,266→274); main text before first form 1,041→56, a source-order proxy, not pixel distance. Tax/insurance/maintenance 2,632→480; 3/5/10-year loan ownership 2,474→495; median simulator first feature 1,595→437. Forms with >800 source chars before first form 22→1 (the remaining SEO-locked page). Across all 1,018 paths initial source chars 1,876,479→1,772,384 (-5.55%), full main text 1,961,830→1,952,086 (-0.5%); exact within-page repeated paragraph chars 3,099 unchanged. This preserves unique source content but the 30–50% redundant-content reduction goal is not yet demonstrated sitewide. 153 source-long pages (>2,500 chars), 407 recurring-template candidates (>150 chars), 106 no-image/table/figure candidates, 87 pages with alt review flags, and 57 exact repeated-paragraph candidates remain. Individual editorial/visual review remains necessary; do not add misleading graphics or alt text automatically.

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
Do not commit raw/output HTML mirror or use it as deployment artifacts. In addition to the offline mirror, actual Vite builds and the existing production-repair stage packager were run locally on the exact source and verified. The evidence CSVs and summary now use the actual built HTML, not the earlier mirror. Runtime/form browser correctness is open; static preserved asset bytes are verified. Raw build/stage files and logs are retained in the isolated working directory, not committed; compact receipts are committed here.

## Required remaining release gates
- Actual guarded browser screenshots before/after for 375/390/430/desktop; no advertising traffic. Local Chromium wrapper exists but binary is absent (`/usr/lib/chromium/chromium`); official Playwright Chromium download returned HTTP 403. No fabricated screenshots. No funds spent or hosted CI run initiated.
- Browser interaction test: native selectors, grade choices, swap, shared query/hash, purchase filters, max three candidates, unknown conditions and PHEV, fuel eligibility, yearly costs, stale results, keyboard/touch focus, details disclosure, mobile fixed controls, horizontal overflow and dynamic ad visibility. Screenshots measured before/after under identical conditions.
- Actual LCP, CLS and interaction performance (lab conditions disclosed; field INP when real field data available), browser scroll pixel and top-of-screen results; 3/10/30-second user comprehension tests are targets only. Accessibility real interaction and image alt review. Complete individual residual long page work and prioritize useful cost/dimension/seat diagrams; do not claim this phase is a finished redesign.
- Integration must apply isolated UX changes to the correct future combined candidate, repeat exact stage checks for 1,018/25/27/64, and preserve existing operational controls. Do not start paid CI or deploy without OWNER release approval.
