# Phase N second staged candidate: review only

## Candidate boundary

- Source content snapshot: `46c3849dde0dbe1be5d07c5798c0f9fe91d70f79` (989 candidate sitemap URLs). This is the first-stage fixed content SHA, **not** approval for a second deployment. Later content and revenue changes need a new frozen source SHA, a regenerated selection and another full quality run.
- Live baseline: exact 261 URLs in the live `/sitemap.xml` after the first release, including all original 111 and the first 150. `phase-n-wave2-urls.json` selects 200 additional paths, producing a candidate of 461 URLs and deferring the remaining 528.
- No second-wave URL is published by this branch or workflow. `main` retains its existing site source. The CI checks out the 989-URL source into a separate directory for build and an isolated local preview only.

## Selection evidence and limits

The reproducible ranking in `scripts/phase-n-wave2-select.mjs` uses unique manufacturer URLs in the article, substantive main text, concrete numeric specifications, comparison table rows, purchase and ownership decisions, links to already published pages and decision tools, and available image evidence. It keeps a cap of 20 per topic family before any shortfall fill. These are search intent **proxies**, not measured query volumes. Pages without a manufacturer source, at least 450 substantive characters, two purchase/ownership terms or image evidence are excluded. The 200 chosen pages have at least 1 official source and at least 1,080 substantive characters; 138 carry a local image asset and 62 link to official manufacturer photos. A local image asset still needs individual editorial/visual matching before OWNER approval; a photo link is not a license to copy that photo.

The selection spans 58 URL topic families. High-ranked examples include family parking comparison (RAV4/Corolla Cross), family SUV comparison (CR-V/Corolla Cross), Roomy/Sienta size, Spacia used-car checks, Harrier parking/safety, RAV4 hybrid/PHEV ownership, and VOXY grade/seating. The source article and official links remain the authority for each specification; this score cannot prove factual correctness by itself. Carnext six placements, Gulliver-disabled configuration, TOP and approved 364 image bytes remain immutable gates. No new ad or partner application is part of this candidate.

## Current isolated checks and release gates

The fixed source built with `npm run build:cloudflare`; all 917 tests and the static content, source, image and unpublished-boundary gates passed in the local candidate checkout. A package audit against the 261 URL live sitemap returned `live=261, added=200, staged=461, deferred=528, redirects=0`; canonical/noindex/local image checks passed. It stripped 683 navigation references into deferred pages from packaged public HTML and installs the pre-hydration visibility guard for links added at runtime. This is package evidence, **not** a live deployment result. The local browser gate could not start because this executor lacks a runnable Chromium binary. The independent GitHub CI workflow must complete the 461-page hydrated browser pass before this candidate is called release-ready.

Before a separate protected deployment, freeze a final source SHA after reviewing any newer valid development changes. Recheck every first-stage URL, TOP design hash, original 357 + reviewed seven images, SERENA C26 HOLD, affiliate flags and all CI on that SHA. Confirm the exact new sitemap diff, self-canonical/noindex, real HTTP, no deferred sitemap/internal links, and a Worker rollback capture. The existing production Worker version is `69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5`; if a future release fails after deployment, restore the immediately captured 261-URL Worker version through the protected workflow, then repeat HTTP/canonical/sitemap checks on the 261 baseline. The former 111-URL Worker is not the second-wave rollback target.

A separate OWNER decision and final GitHub protected-environment approval are required for a second-wave release. No DNS, billing, hosting plan, ad or Search Console changes are authorized by this preparation.
