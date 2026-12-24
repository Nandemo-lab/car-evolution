# Design competition — representative five only

This directory is an **isolated design experiment**; not a production release,
not a deployment contract, and not a merge-all-branch candidate.

## Reproduce

Run the existing five-route Vite build and `representative/compose.py --followup`
per its README. From the repository root, use fresh output paths on the same disk:

```bash
python scripts/carvista-r14/competition/a/compose.py .representative-preview/site-followup .representative-preview/competition-a
python scripts/carvista-r14/competition/b/apply.py .representative-preview/site-followup .representative-preview/competition-b
python scripts/carvista-r14/competition/c/build.py .representative-preview/site-followup .representative-preview/competition-c
python scripts/carvista-r14/competition/selected/apply.py .representative-preview/competition-b .representative-preview/competition-selected
python scripts/carvista-r14/competition/followup/apply.py .representative-preview/competition-selected .representative-preview/competition-final-review
```

Serve locally with noindex/nofollow and block external ads, analytics, tracking and
service workers. Never deploy these directories. Unbuilt destinations deliberately
do not render inside the five-route preview.

## Result and safety

A: editorial gallery. B: discovery-first, larger comparison example and purchase
CTA. C: photo-forward comparison. The CD selected B after inspecting each
desktop and mobile browser screenshot; all three used the existing native
interactions. Then unified the menu, edited related-reading order/density and
article structure. First independent review: 74/100 (CD) and 75/100 (mobile).
Both flagged article's lack of verified interior comparison evidence,
catalogue discovery/length, some mobile hierarchy. CD spotted footer-after
content. Follow-up: truthful 7/8-person representative specifications and
generic real-car confirmation flow (NOT a model-specific seat layout; actual
aisle/cargo measurements unverified), purpose-led catalogue navigation using
existing manufacturer filter, 2×2 mobile vehicle timeline, and floor-mat content
moved into proper article reading area. Original links/images/meta/input IDs and
85 unique approved artwork paths+hashes preserved. All 43 home cards load, their
computed size/object-fit/position/transform/filter match previous preview at
390/1440 after image decode; this is not the stricter production visual gate.
20/20 display checks on each integrated candidate, no horizontal overflow or JS
errors. 390 previous integrated candidate operation regression across all five
routes passed; representative VOXY/NOAH 5-year purchase scenario matched old
calculator exactly. The final purchase HTML/assets are unchanged from that
integrated candidate. Final home maker selection Toyota 15, Honda 8, reset all 43;
two vehicle pages across 4 widths passed. Browser-emulated devices only.

Local LCP sample (comparison page, three-run median, external requests blocked):
previous isolated candidate desktop 316 ms, chosen candidate 376 ms; mobile
272 to 276 ms. This is noisy and desktop sample worsened; no production or
network performance claim, final speed gate incomplete.

Prior checkpoint: ac3b71217dc407f38c4ea0a8a326bed56834523e.
Read-only operating main reconciliation: 253bc25bbd5e478275475e29416c20de6a0ee1f4
(2026-12-24). New main retires legacy deployment paths, locks approved artwork
and mandates static + independent rendered floor/Worker validation and OWNER
release gates. Source floor: f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b. Do not
copy obsolete workflow files from this design branch into main or execute them.
Future release must use the latest fixed-main hardening scripts/locks and
approved release/studio contract. Nothing in this experiment updates main,
production, CI, SEO locks, ads, or any operational policy.

Second independent blind review on the fixed followup build:
- CD 84/100 (9,8,8,8,8,8,9,9,9,8). Weakest route: VOXY/Serena family
  comparison; evidence-backed seating/cargo visuals needed, catalogue and
  vehicle lower-page editing, gray fine text. PC 1440 and mobile 390.
- Mobile 83/100 (9,8,8,8,9,8,8,9,8,8). Weakest route: comparison form;
  375px selectors and CTA below fold, long vehicle heading/navigation,
  repeated small text. PC 1440 and mobile 375/390/430, 20 views and operations.
- Both scores below 90, up 10 and 8 from first round. The five-person group,
  full rollout and final production validation remain gated. Not release-ready.

Third, narrow improvement (run from repository root after building fixed
followup):
```bash
python scripts/carvista-r14/competition/breakthrough/apply.py .representative-preview/competition-final-review .representative-preview/competition-locked-review
```
This version improves mobile vehicle navigation and reading rhythm without
shrinking the locked artwork, widens initial native comparison controls from
151px to approximately 269px at 375px, and makes compare action visible in the
844px viewport. The form stays static to avoid a detected overlapping sticky
CTA. For the representative 2022 gasoline FF/2WD grades, added a source-based,
non-scale seat-count schematic (2+2+3 versus 2+3+3; Serena's movable center seat
in row 2). Manufacturer references are attached to the actual diagram: Toyota
2022 VOXY catalog page 3 and Nissan C28 2022 equipment list page 2. No real
interior shape, aisle or cargo measurement is asserted.
Actual Chromium 5 routes × 360/390/430/1440: 20/20 with no horizontal overflow
or uncaught JS errors. Existing original anchor URLs, image URLs, meta/canonical,
input/select IDs and scripts preserved; 85/85 approved assets hashed correctly.
All 43 home-card computed image geometries and render properties at 390/1440
unchanged. This is not the new full production rendered-floor gate.
Latest 390 representative operation checks 5/5; VOXY/NOAH five-year
representative calculation remains byte-for-byte numerically equal to
baseline. Purchase LCP three-run local medians 520→456 ms (desktop) and
448→408 ms (mobile); parallel browser workload, first desktop baseline
outlier 1424 ms, so do not treat as production performance certification.
The 1,013 other routes, actual mobile hardware, full 43-vehicle hero-render
gate, full-main integration/build, all advertising/SEO/operational regressions
and production release validation remain incomplete.

Third independent review on competition-locked-review:
- CD 82/100 (8,8,9,8,8,8,8,8,9,8).
- Mobile 82/100 (8,8,9,8,8,8,8,9,8,8).
Both independently found the purchase task's key blocker: the historical
example is ineligible for ownership costing, and VOXY candidate search (141
results) initially exposes 12 ineligible specs. Native controls work, and
fuel mismatch correctly blocks calculation, but the primary purchase journey
is not convenient. Next design work: prioritize genuinely cost-eligible
current specs without hiding access to historical results and distinguish
visual-history and cost examples; eligibility filter and task-led progression.
Other deductions: repeated dark panels/small comparison imagery, apparent
shape discrepancies between hero/detail art, small-label wrap and varied
typographic/accent treatment. Never alter locked artwork without the existing
approval process. Both scores declined relative to the second group, while
some actual UX defects were fixed; do not substitute previous scores for the
fixed latest candidate. No padding of scores; no all-five review or rollout.
HOLD. Both reviewed all five routes in real Chromium; CD 1440/390, mobile
360/390/430/1440, mode, generation and image operations. Actual device,
out-of-isolation destinations and all cost-input combinations unverified
by the judges. The local QA verified one representative calculation only.

Only the isolated prototype branch should be updated. No main merge, no CI,
no deployment, no payment. Resume from this checkpoint, not another broad
redesign or indiscriminate full-site verification.
