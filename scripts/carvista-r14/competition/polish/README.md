# Photo-led representative five — isolated checkpoint

HOLD. This is a five-route design review candidate, not a deployable full
application or a fulfilled independent design gate. Existing image, SEO,
advertising, calculation and release protections remain in force.

## Reproduce the fixed candidate
Use the exact prior journey-release-review from branch checkpoint
cbd87f9e720b13d0ec6cf7129f98272fd52be401 (see ../journey/README.md).
Do not run retired deployment scripts. From the repository:
```sh
python scripts/carvista-r14/competition/polish/apply.py \
  .representative-preview/journey-release-review \
  .representative-preview/polish-fixed
```
The composer writes only new, isolated files. It hard-links unchanged assets,
unlinks each modified HTML before writing and does not touch the previous
candidate. Review with the existing isolated browser server. Use the current
operational main's locked studio asset manifest for read-only preservation:
```sh
git show 253bc25bbd5e478275475e29416c20de6a0ee1f4:docs/operations/studio-catalogue-release-floor.json > /tmp/cv-floor.json
python scripts/carvista-r14/competition/polish/verify-preservation.py \
  .representative-preview/journey-release-review \
  .representative-preview/polish-fixed /tmp/cv-floor.json
```
Do not substitute this check for the current full-stage studio gates.

## Design changes
- Home: prominent paired-year photo exhibition and larger year typography,
  direct search + editorial comparison routes, manufacturer selector beside
  catalogue, all 43 approved cards kept in original order and geometry.
- VOXY/N-BOX: specific generation story, photo-led selection and chapter
  hierarchy; existing hero, annotated source images, controls and links kept.
- Purchase: exterior / cost intent, example, stage and native input form
  visually differentiated; no calculation script or data changes.
- Editorial: existing source-backed seat diagram and 7/8-seat decision
  become the primary visual, with exterior and dimensions alongside/below.
- Shared: consistent navigation typography, focus indicators, dark/gold brand
  with warm neutral surfaces used specifically for figures and form inputs.

## Scope of evidence
Fixed candidate differs from the initial integrated review solely in two CSS
contrast corrections (article and purchase). Initial integrated browser
smoke: 25/25 viewport/overflow/local-image/runtime checks (all five pages,
360/375/390/430/1440px); external ad pixel deliberately blocked. Article and
purchase require the final targeted screenshot recheck. All 85 approved
studio files match locked SHA-256; no existing href, image URL/srcset, meta,
canonical, title, structured data or form-field identity lost in static
five-route preservation. All 43 home card image sizes, fit, position,
transform, filter, sources and load state match in 375/390/430/1440px
(172/172). Vehicle hero geometry compared in 390/1440 on both vehicles;
native generation selection, image zoom, slider passed. Purchase four selected
scenarios incl. eligible search, examples and unavailable state passed before
two CSS contrast corrections; prior native calculation inputs unchanged.
No full-site rollout, live production speed, real ad, full-stage runtime
release verification, or public deployment is asserted.

## Post-review CTA correction
Reviewers found a gold-on-gold native vehicle purchase candidate link. The
current source separates editorial text links from the native CTA and fixes
its foreground on the existing gold background. Recompose into a fresh
`polish-corrected` directory. This candidate differs from the judged
`polish-fixed` only in vehicle.css. Four actual Chromium CTA checks
(VOXY and N-BOX × 390/1440) pass at 10.68:1, no horizontal overflow; no data,
href or native event change. The corrected candidate has not received
independent full rescoring.
```sh
PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/path/to/chromium \
  node scripts/carvista-r14/competition/polish/verify-cta.cjs \
  .representative-preview/polish-corrected .representative-preview/cta-evidence
```

## Independent screening and remaining blockers
Both judges independently viewed and operated the same fixed candidate
`polish-fixed` without previous ratings or developer intent:
CD **72/100** (8,7,7,8,7,7,7,7,8,6), mobile UI/UX **79/100**
(8,8,8,8,8,7,8,8,8,8). Mean 75.5. Prior 90-point criterion unchanged.
Shared reductions: native gold CTA contrast (corrected in subsequent
unscored candidate); small generation thumbnails and long time to the first
action on mobile; uniform dark sections and repetitive lines; premium
purchase form still inadequate; mobile expanded comparison loses simultaneous
view; photo framing / scale tension. Images are locked; do not change
approved files or their required hero/grid rendering without OWNER approval
and the current release gates. Normal scrolling follow-up in Chromium
(390/1440, all 43 cards each) confirmed 86/86 successful image loads, without
forcing eager loading. No full independent 5-person review or all-site
rollout was performed because the screening gate failed.
Next effort should replace the accumulated presentation architecture with
purpose-specific editorial layouts rather than add further small overrides.
Confirm a coherent representative concept in real screenshots first, retain
the fixed image/SEO/operational constraints, and only then roll it into the
actual current production-descendant app. No live deployment, charges, main
changes or release-gate bypass authorized by this checkpoint.
