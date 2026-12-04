# Phase N first staged release: completed 2026-12-04 JST

## Immutable production handoff

| Field | Confirmed value |
| --- | --- |
| Approved source SHA | `46c3849dde0dbe1be5d07c5798c0f9fe91d70f79` |
| Protected `main` workflow SHA | `48716c6005f2a5c21a5933fc32f9fb1a5242abff` |
| Production run / job | [47252960541](https://github.com/Nandemo-lab/car-evolution/actions/runs/47252960541) / `144773074885` |
| Protected environment | `carvista-production`, approved by OWNER before deployment |
| Active Worker version after release | `69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5` |
| Previous Worker version | `0369868e-637d-4241-a02b-156312e4f098` (111 URL baseline; not the rollback target for a later wave) |
| Published URL scope | Existing 111 preserved + 150 in `phase-n-staged-urls.json` = 261 |
| Deferred scope | 728 omitted from sitemap and published internal navigation; no broad temporary redirect; representative direct requests returned 404 |

The protected run succeeded. Its post-release verifier checked all 261 sitemap URLs, self-canonicals, fonts and 364 existing/reviewed images: `errors: []`. Independent sitemap comparison matched the exact packaged 261 URL list; 20 sampled deferred paths returned HTTP 404 without a `Location` header. The TOP design, 357 approved images, seven reviewed images, VOXY hero, SERENA C26 HOLD, six Carnext placements, Gulliver-disabled state and global ad stop remain release gates.

Search Console accepted a fresh `/sitemap.xml` submission and showed `Success / 261 detected pages` on 2026-12-04 JST. Five new decision guides (`/choose-two-vehicles.html`, `/parking-clearance.html`, `/trade-in-vs-separate-sale.html`, `/used-car-condition-checklist.html`, `/used-car-estimate-compare.html`) each showed the priority crawl queue confirmation after URL Inspection. Submission does not mean indexed. The normal monitoring process owns later indexing and traffic checks. No DNS change, extra charge, new ad, or additional production publication occurred.

## Boundary for the second stage

This approval covered only the first 261 URLs. The second stage starts from the **current** Worker `69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5` and the 261 URL sitemap, not the former 111 URL release. A future protected deployment must record its own full source SHA, main workflow SHA, approved URL selection, active Worker version immediately before deployment, full CI and quality evidence, and separate OWNER approval. If the second stage fails live verification after deployment, the workflow must restore the captured current Worker version and verify the 261 URL baseline again. Never roll back to the prior 111 URL Worker merely because a second-stage attempt failed.

The first-stage run and Google submissions are complete; do not repeat them when preparing the second stage. The remaining candidate pages are development assets, not production authorization.

## Comparison count correction

The candidate registers 140 generations, while `availableComparisonSpecs` verifies 138 comparable generations. Pajero generation indices 0 and 1 still lack the required manufacturer comparison material. Do not report 140/140 until those two gaps are sourced and tested.
