# Task-led representative five — isolated review checkpoint
**HOLD / no production or main integration.** This is a task-led functional
and editorial improvement, not an approved release.

## Reproduce without redoing the competition
Use the previous fixed representative review candidate
`.representative-preview/competition-locked-review` from the exact
review branch checkpoint b3400ad52a49c716df19a7ff4ce79b666753b509.
If missing, regenerate it in a private checkout of that SHA, using the
competition/README.md reproduction chain before moving the fixed directory
to this review workspace. Do not run any old deployment workflow.
From the development repository root:
```bash
CARVISTA_LOCKED_PREVIEW_ONLY=1 VITE_GA_MEASUREMENT_ID=G-0KJP4GT8H8 node node_modules/vite/bin/vite.js build --config scripts/carvista-r14/representative/vite-five.mjs --outDir .representative-preview/journey-raw
python scripts/carvista-r14/competition/journey/apply.py .representative-preview/competition-locked-review .representative-preview/journey-raw .representative-preview/journey-final
# Existing locally available Chromium/Playwright; no extra paid service:
PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node scripts/carvista-r14/competition/journey/verify-browser.cjs .representative-preview/journey-final .representative-preview/journey-evidence
```
The composer imports the freshly compiled true comparison module and its
dependencies, not a mock or patched minified script. Four other approved
review routes receive only scoped editorial/navigation changes. Previous
review builds are not overwritten. Local browser server has noindex,
external requests blocked, no service workers. Non-five-route destinations
are intentionally not included. The complete production app and release
contracts have not been integrated.

## Implemented user journeys
- Purchase vs exterior mode use the native eligibility function. VOXY has
  141 matching verified specs, 105 cost-eligible, 36 excluded; initial 12/12
  cost-eligible newest-year first (previously 0/12). Eligibility and pair
  compatibility use the existing fuelCostEligibility, not a new calculator.
  Excluded specs are directly viewable with the existing refusal reason,
  cannot be added for costs, and remain usable in exterior comparison.
- Sequential vehicle-name searches (VOXY then NOAH) retain deliberately
  shortlisted candidates; other detailed filters still constrain the entire
  shortlist. Unsupported existing shortlists remain ineligible and receive
  replacement guidance. Visual mode retains all results in original order.
- A purchase example uses the real May 2026 VOXY / NOAH 90-series Hybrid
  S-G FF 7-seat specifications (WLTC 23.6 km/L), directly reaching the native
  editable cost form. No sample sale price, financing amount, resale amount
  or taxes are invented in the UI. Exterior example remains historical.
  Clear cost action for compatible candidates, result → edit → calculate again.
- Home clarifies model/year comparison and search, vehicle pages clarify
  historical generation count/shorter navigation/direct native comparison
  links, article foregrounds source-backed 7 vs 8-seat conclusion, links to
  seating/exterior/dimensions, and preserves exact existing information.
- No car data, cost formula, approved artwork, existing URLs, SEO lock,
  ads, auto-operation or production configuration edited.

## Actual verification
- 64/64 focused Node unit tests (purchase-candidate-search, buyer-planning-eligibility,
  compare-search-phase2, ownership-cost, compare-fuel-phase3, vehicle-planning-state,
  compare-page-imports).
- 20/20 initial display: 5 x PC1440/360/390/430 in Chromium. Zero horizontal
  overflow or uncaught JS exceptions. Four VOXY smoke rows report the same external
  A8 tracking pixel, intentionally blocked; no local vehicle image failure.
  This is not an advertising connectivity test.
- 5/5 prior representative native operation regression; purchase result
  matched old 2022 VOXY/NOAH baseline exactly.
- 4/4 additional end-to-end browser scenarios: VOXY → NOAH search, 390 purchase
  example, PC1440 purchase example, 360 excluded case → exterior comparison;
  all three eligible paths run actual cash calculation and edit annual mileage
  10000→15000 with result refresh. Example 5-year cash cost 2,960,170 /
  3,060,170 yen, then 3,140,255 / 3,240,255 yen; hypothetical test inputs not
  market quotes. Fuel 170 yen/L, catalog WLTC 23.6, test purchase 3M/3.2M,
  annual other costs 120k, test resale 1M/1.1M.
- 85/85 approved unique files (fixed main floor) exact, all 43 home-card
  image size/object-position/fit/transform/filter unchanged at 390/1440
  after image decode. Existing link/img/metadata/canonical/input/select IDs and
  JSON-LD preserved across all five. Fresh Vite bundle refs intentionally updated
  for purchase. Still not the complete high-DPR rendered-floor certification.
- Individual device Safari, all input combinations, 1,013 other routes,
  production/ad/network speed and full operational regression unverified.

## Operational safety
Read-only remote main: 253bc25bbd5e478275475e29416c20de6a0ee1f4.
Verified production source: f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b.
Both unchanged at start. Review branch b3400ad... only is updated. Treat
current main hardening rules (retired writers, fixed static/rendered locks,
all production/SEO/ad/automatic-operation gates) as authoritative, not
outdated scripts on the review branch. No deployment or CI, no extra charge.
OWNER explicit design approval and existing approved release gate are required.
Full integration and rollout only after design gate; never claim this preview
is the completed production site.

## Independent score and post-review fix
Fixed `journey-final` was separately evaluated by two blind reviewers.
CD 81/100 (9,8,8,8,8,8,9,7,8,8); mobile 83/100
(9,8,8,8,9,8,8,8,9,8). Both below 90. They confirmed the value of the
vehicle-history entry, unified palette, generations, source-bound seat
comparison and eligible search. Both found historical exterior example →
purchase mode retained an ineligible pair and hid the cost example; long
mandatory price input impeded a novice's first success. Other deductions:
monotonous 43-car catalogue and long reading blocks, small secondary labels,
desktop hero spacing, visual inconsistencies in controls. CD did not independently
finish final cost or re-cost, and mobile confirmed cost-form arrival but not
complete calculation. They did not see the developer's technical results or
previous scores. No all-five review or full rollout.

Post-review narrow recovery amendment (not independently rescored):
- Run apply.py using the same locked + fresh Vite raw source, but fresh target
  `.representative-preview/journey-release-review` (name does NOT mean
  production-ready). It adds a visible recovery link on ineligible shortlist
  to a separate noopener tab carrying the exact two eligible published keys.
  Original historic pair, filters, saved candidates and private inputs are
  not replaced. Also usable as an optional demo when no candidates selected.
- Explicit optional hypothetical demo tab: sample-only assumed costs, never
  claimed as real vehicle prices or quotes; refuses to overwrite existing
  monetary inputs. Entered amounts and visible result remain marked as
  demonstration. Uses native calculator and eligibility, not new arithmetic.
- Recovery Chromium 390/1440 actual click → separate tab → native calculator
  result 2,960,170/3,060,170 yen with visible demo warning; original tab keys
  and URL unchanged: 2/2 passed. Initial raw assertion against hidden
  native table innerText failed because the table is collapsed; corrected
  test to assert visible result values and warning, separately checked native
  table text from other test. No runtime error.
- Repeat with `node scripts/carvista-r14/competition/journey/verify-recovery.cjs
  .representative-preview/journey-release-review .representative-preview/journey-evidence`
  using the existing Playwright/Chromium env variables above.

Scores refer exclusively to journey-final; do not treat the amended candidate
as 90 or claim an independent rescoring has occurred. Remain HOLD. Next work
should concentrate on a genuinely understandable cost experience without
fewer required fields through fabricated defaults, and information hierarchy/
catalogue organization; do not redo research or all-route verification until
the representative design is ready.

After the recovery amendment: browser journey rerun 4/4 and purchase initial
display 360/390/430/1440 4/4, no horizontal overflow or uncaught JS exceptions.
The other four HTML routes are byte-identical to scored journey-final,
with their editorial scripts/styles and artwork retained. Recovery 2/2
validated the actual visible result (not a static depiction), plus exact
preservation of original shortlist and URL. Latest source includes the
post-review amendment; the scored fixed browser candidate is separately
preserved in the local review checkpoint and evidence screenshots/records.
