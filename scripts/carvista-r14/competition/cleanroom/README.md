# Clean-room five-page review (2026-12-24)
 
**Review-only. Do not release or merge.** The new page structures do not load the previous representative layout CSS. Vehicle pages retain the separately approved studio-frame CSS; their native model/slider engine is unchanged. Home's original image assets, native catalogue/search/year/menu, source links and metadata are preserved. Purchase uses the original source-backed selector and calculation engine. The article preserves source content and links and adds a grade-specific visual lead from the existing public specifications.
 
Source for this isolated review: formal production source `f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b`, with the previously recorded native purchase/vehicle corrections. Observed latest operations main `253bc25bbd5e478275475e29416c20de6a0ee1f4`; this review stage is not a claim of full integration into that main. Isolated candidate parent `2b8ebedc1d8be30667c2c93d7b12aa9c58d1169d`.
 
Reproduce using a fresh native five-route Vite build (see `representative/vite-five.mjs`), then:
 
```sh
python scripts/carvista-r14/competition/cleanroom/compose.py .representative-preview/raw .representative-preview/clean-five
python scripts/carvista-r14/competition/polish/verify-preservation.py .representative-preview/raw .representative-preview/clean-five docs/operations/vehicle-hero-framing-20261223.json
CHROMIUM_PATH=/path/to/chromium PLAYWRIGHT_MODULE=playwright node scripts/carvista-r14/competition/cleanroom/verify-cost.cjs .representative-preview/raw .representative-preview/clean-five
```
 
Do not use a previous assembled design as the raw input; no workflow or production output is changed. Preview must remain isolated, noindex, with external advertising/analytics traffic blocked. Primary design exploration is the five-page candidate, not the 1,018-URL site. The initial conservative gates will remain in force: two independent reviewers >=90, same candidate remaining three >=90, then template expansion and full final review. No scores are inferred from automated tests.
 
Confirmed representative preservation comparison: no lost original href, image/srcset, input/select, title, meta/canonical, structured-data inventory; 85/85 exact approved studio image checksums. The visual geometry verification on 360/390/430/1440px both vehicle pages and 9 widths on catalogue verified against frozen studio frames. Real cost sample produced identical native result text at 390/1440px (3,210,170 and 3,310,170 JPY for explicitly supplied test inputs). These are local fixed-case results, not market-price estimates.
 
Not release-ready: sitewide application-level integration, SEO observation protections, ads and production behavior, real-network speed, every route's quality and final five-independent-review gates still require completion. This checkpoint does not authorize a deploy.
 
## Focused correction after independent review
 
The first frozen clean-room candidate was independently reviewed by a creative director and a mobile UI/UX reviewer in separate browser sessions; neither reached the 90-point gate. Both identified a mismatch between the vehicle page's purchase-candidate label and its destination, long repetitive browse paths, narrow mobile comparison composition, and branding/header differences. Do not treat the prior review as approval of any later candidate.
 
The next candidate replaces those task paths instead of merely adding decoration:
 
- Purchase candidate links preserve their source URL data and hand the precise model/generation search term to the native purchase finder (no grade selected or price inferred).
- Home search precedes the interactive exhibition and the story-first structure keeps the full catalogue accessible without making the mobile visitor scroll through every car.
- The article's source-specific two-vehicle image and comparison table share the same mobile screen; originals can be expanded in an accessible dialog.
- Shared header, navigation, vehicle guide and editorial spacing; exact studio hero positioning remains a release condition.
 
Targeted workflow regression:
 
```sh
CHROMIUM_PATH=/path/to/chromium PLAYWRIGHT_MODULE=playwright node scripts/carvista-r14/competition/cleanroom/verify-focus.cjs .representative-preview/clean-five
```
 
The newer source is not independently approved. No sitewide expansion, main merge or production publish is authorized by this checkpoint.
 
## Follow-up: user task completion, not minor decoration
 
A second independent representative-only review still did not reach the release quality gate. Its specific task-level deficiencies were used to create the newer flow candidate (not yet independently scored): mobile full-width image reveal with an explicit side-by-side mode; initial comparison example with source-verified model/grade/dimension evidence; direct search-first purchase path, source notes adjacent to the search; an exact-model fallback if a specific historical generation has no confirmed cost-eligible results; article-to-comparison prefilled generation pair. No unconfirmed grade or private price is selected. The example dimensions are for the actual verified selected grades, not all models.
 
Recreate with `compose.py`. Targeted browser route:
 
```sh
CHROMIUM_PATH=/path/to/chromium PLAYWRIGHT_MODULE=playwright node scripts/carvista-r14/competition/cleanroom/verify-flow.cjs .representative-preview/clean-five
```
 
The five-page gate remains HOLD. The next actionable task is independent assessment of the latest frozen candidate after focused checks, not a repeat of past research or full-site HTTP checks. Do not expand to all URLs or publish until the required design and safety gates are satisfied.
