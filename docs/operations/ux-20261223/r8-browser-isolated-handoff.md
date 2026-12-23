# R8 design refinement and real-browser environment (2026-12-23 JST)

Source parent: `d308aea87ede8b4b8295ab7645a24536b8cc62cb` (R7 + isolated Studio V17 evidence).
The separate Studio V17 main release run 51278017338 was observed completed/failure; V14 run 51242856187 was observed success. V14 exact 391c0813e8c10af75e7298bd25c0e338e11e6a04 is the fixed comparison/preservation target, not an assertion about current CDN bytes. Formal release requires current serving payload/SHA, OWNER admission and all existing safeguards. Do not retry the separate production run.

## Change
- ALPHARD 30/40: exact two existing comparison images, equal central framing removing side-only padding, same brightness correction, existing image accuracy and non-measurement disclosures, one-car-at-a-time display enabled, navigation and responsive dimensions table.
- PRIUS 50/60 image intentionally absent in source pending verified 2018 facelift visual; this SEO-protected page remains unchanged in the route-scoped transform. Do not invent an image.
- R7 VOXY/SERENA, loan and mobile annotation refinement kept.

## Environment and evidence contract
The old local Chromium executable is absent. One bounded public GitHub standard ubuntu-24.04 runner on this specific non-production branch installs official pinned Playwright 1.62.1 and its Chromium headless shell; success is established only after a real browser smoke test. It builds the full exact git source and the fixed V14 source, selects the frozen 1,018 public URL sitemap, and creates separate raw review and protected overlays. Read-only token, no deployment secrets, no production operations, no paid runner, one-day artifact retention, no autonomous reruns. Local isolated preview artifacts may be materialized for independent real-browser reviews, without public deployment.

Planned gates: existing full quality gate, exact 27 locks and original hashed assets, same-origin HTTP byte sweep incl 25 held URLs, 43 hero pages and 8 principal pages at 360/375/390/430/1440, representative operations, baseline screenshots, 64 approved ad href/visibility per width, public 1018 browser regressions at 390/1440, no live ad clicks/analytics transmissions. Output must include failures/unverified explicitly. A passing automated gate is not a design score. Five independent actual-browser reviewers must separately assess the same candidate without coaching or prior scores. No 90-point claim until verified.

All work `releaseAllowed:false`. Protected overlay is a review simulation, not an approval receipt.
