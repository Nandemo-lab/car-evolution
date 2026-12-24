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
