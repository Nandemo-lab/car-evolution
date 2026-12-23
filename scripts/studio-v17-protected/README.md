# Studio V17 protected release handoff — HOLD, 2026-12-23 JST

The immutable V17 reviewed source is `de64090f01a3f55bc449d6ba1bad2280bf117dc6`. The V17 isolated one-shot workflow at `e989f285c208b575e9d6bda59252beec441bf41d`, GitHub Actions run 51271942410 (attempt 1), completed successfully. The official artifact 17638190318 was independently downloaded and SHA256 verified (14,033,180 bytes, SHA256 f4164414892d8588da38ce17750ec99080b2804908f6e024ba2134bc078e38b0). See isolated-contract.json and official-receipt.json. Artifact retention ends **2026-12-25 16:12:54 JST**; a new separately authorized immutable isolation run is required if the proof expires before release. There is no retry by default.

## Verified official evidence

- Previous V14 payload bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27 (1,596 files); V17 payload 4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775 (1,638 files). GA configuration and all original assets retained. Only 43 vehicle-page documents and 42 additional studio assets differ, excluding manifest metadata.
- 1,619 unit tests and full quality gate passed.
- 1,661 exact local Cloudflare Worker HTTP observations, 1,018 public routes, 617 assets, 25 held URLs and internal manifest 404, all four redirects validated.
- 277 real Chromium vehicle checks; 86 phone/PC screenshots; 136 browser ad/lab observations; 28 interaction checks; 64 ads visible at both widths.
- Full fresh 2,036 browser observations across all 1,018 URLs at 390/1440px, all pass, no outgoing external ad/analytics requests or real ad clicks.
- The official proof/archive was validated locally by proof.py, not inferred only from CI status. The isolated run used a public standard GitHub Actions runner and local Wrangler; no Cloudflare credentials, no remote Worker upload, no production DNS/route/plan changes. No paid service introduced.

## Prepared but not activated

All files here are deliberately under scripts/studio-v17-protected on the review branch. production-draft.yml is **not** installed under .github/workflows and cannot trigger on this branch. No main merge or live release has occurred. Source images are representative studio illustrations, not manufacturer-certified exact trims. OWNER must assess the visual preview before explicit live design approval, as required by AGENTS.md.

Existing main observed 871432816cb6f9c805ca5c52d9e64bee88b41a4c, previous published V14 Worker 97fe08a2-6148-4bf7-ab95-2ea40a392e0a (from historical verified production run 51242856187). Active Worker, Free plan, sufficient current usage allowance, current production ad expiry, and mandatory independent GitHub protected environment reviewer must be confirmed again before installing the one-shot draft. If main or active Worker has changed, STOP; do not silently repin. Artifact must remain unexpired. No credentials exposed here.

After express OWNER approval to prepare live:
1. Verify current free budget, environment protection (carvista-production, main-only, independent OWNER review), current main, actual active Worker, artifact identity. Do not weaken any protection.
2. Install the draft at .github/workflows/carvista-studio-v17-protected-production.yml plus exact scripts on main only; this is a separate, approved, one-shot operations commit. No merge of experimental source. Fixed source is separately rebuilt.
3. Same-run preapproval rebuilds exact V14 and V17 and read-only verifies every current live response and advertisement endpoint/visibility. If successful the existing independent environment waits for OWNER's final approval.
4. After protected approval, rebuild, verify same-run proof with two-hour expiry, check exact previous active Worker and live sitemap/home/locked car page, deploy once to existing carvista-static only. Check every live public response, all assets, held/redirects, advertisements, blocked canonical GA and interaction correctness, plus 43 heroes at two widths. Any post-write verification failure triggers only an attributed, bounded rollback to previous Worker. Unknown active deployment = HOLD, not overwrite.
5. No domain, DNS, route, plan, billing or indexing changes.

Draft syntax and six boundary tests passed locally; official archive inspection passed using the actual archive. Production workflow itself has NOT been executed. The Cloudflare account state and free plan are not freshly verified in this run.

## Existing CLS diagnosis

A fresh local Chromium investigation recorded V14 Legacy and CR-V at 700px around 0.5093 CLS, V17 at 0.4344/0.4313. The shifted element is the generation detail section after hydration, not the hero image clipping or width. At 375px Legacy 0.0000 -> 0.0443 in one sample; CR-V 0 -> 0. These are lab observations; timing-sensitive, not field CWV. Future work should reserve/render the generation-detail and timeline structure before hydration without changing content. This existing problem is not concealed or claimed fixed by V17; do not make unreviewed layout changes to this fixed source. Real physical phone checks and field LCP/CLS are not performed here.
