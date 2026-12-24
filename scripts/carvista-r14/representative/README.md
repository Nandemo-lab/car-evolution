# Representative five — isolated design review

This is a review-only experiment, NOT a publishable build. It keeps production
studio artwork, data, the normal build and SEO observation locks intact. N-BOX
is rendered as an isolated visual trial; no permission to change it in production
is implied. No other routes are built as HTML. The preview must be served locally,
with external analytics/ads intercepted and `X-Robots-Tag: noindex,nofollow`.
Do not deploy this directory or open a production pull request.

From the repository root, with the existing dependencies installed and Python
lxml available:
```
CARVISTA_LOCKED_PREVIEW_ONLY=1 VITE_GA_MEASUREMENT_ID=G-0KJP4GT8H8 node node_modules/vite/bin/vite.js build --config scripts/carvista-r14/representative/vite-five.mjs
python3 scripts/carvista-r14/representative/compose.py
```
Serve `.representative-preview/site` in an isolated browser. The five routes are
listed in `compose.py`. The UI-only enhancements preserve native selection,
calculation, annotation and slider APIs. The article transformer checks the
source text, link, image, meta and ad inventory before writing.

Review status: **HOLD** until both independent design reviewers score >=90/100,
then all five independent reviewers score >=90/100 on these five pages, then
sitewide expansion and final review/technical gates. No deployment authorization.
The base is prior isolated source candidate 11af5735228ef412774f3eb35c966238dca9677d,
with the latest main (9d29f385ad6109faec23075292163a64129ed97a) studio release floor
and receipt documents reconciled. The production floor source is
f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b; production public assets have not been edited.

## Review checkpoint (2026-12-24)

Fixed candidate 011011a778aaa74343824fd3a32c505a806648af:
independent CD 75/100; mobile UI/UX 74/100, both below 90. Item order is
first impression, polish, originality, intuitive information, mobile, discovery,
photo/type, interaction, consistency, commercial completeness.
CD: 8,7,8,8,7,8,8,8,7,6; mobile: 8,7,7,8,8,7,8,8,7,6.
Both identified the comparison footer's unreadable gold-on-gold actions, legacy
link colors, and incomplete consistency as major deductions.

Follow-up: moved late vehicle content into a unified reading section with footer
last, added visual comparison example to the initial purchase stage, fixed
purchase footer actions and links, and made article comparison side-by-side on
mobile with native enlargement toggle. Original links/images/meta/input IDs
were checked against the fixed candidate. Changed-route Chromium tests:
vehicle + purchase 12/12 across 1440/360/390/430px; article toggle 3/3.
The follow-up has **not** been independently rescored. HOLD continues.
No five-person review or all-URL expansion/regression was conducted this round.
Remaining global issues: visual hierarchy, brand navigation/menus, mobile list
density, full article editorial depth, image alignment, actual device tests.
Production/main unchanged. Re-run compose (or use --followup to retain site).
