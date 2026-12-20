# Night fixed-candidate evidence reuse bridge — HOLD

Fixed source: `7f541b8054e04752da6924e9f15b6b2e7e9e6797`. Do not change it.
Operations base: `fb0f3fb5f6cde70d55f25def1335c3916ba4c8bd`.
Current production is last evidenced as `c8c691e7fc47df0e4b6baa8b8884818553fa29d0`;
historical active version `9b06fcfb-3f79-4880-bef2-586826cdb11c`.
No deployment or dispatch is authorized by this document.

## Independently retrieved inputs and local result (2026-12-20 JST)
- Isolated QA run 50637314626, attempt 1, artifact 17371041017: 21 files.
- Prior actual production run 50613549802, attempt 1, artifact 17366324475: 29 files.
- Same prior run's preapproval artifact 17360978513: 32 files.
- All three archive SHA-256 values independently re-matched API metadata.
- Prior production and prior preapproval proof documents exactly match; the former contains the deployed Worker UUID above.
- Candidate and previous manifest URL sets match exactly (1,018 published paths, 25 withheld, no new indexing).
- Isolated candidate report verifies 1,593 tests, 1,018 hydrated pages, 1,043 HTTP paths, 192 ad/device conditions, 40 decision checks, 80 internal route events, zero external requests allowed / real ad clicks / real impressions in its recorded scope.
- Actual bundled package file inventory: 1,596 files, digest `06c43f2d180ee63fea879249a22c6d2b3a99a0e5680b8b2c5f6973a8387fec77`. That is the recorded tested digest, not a fresh local reconstruction.
- Added `scripts/verify-carvista-night-qa-reuse.py`: verifies three ZIPs, metadata, previous same-run proof, fixed candidate reports and 1,018/25/64 inventories. Can write and re-verify a new run's QA-reuse receipt for an independently reconstructed asset directory.
- 13 local unittest cases passed with actual ZIPs and normal and optimized Python. The successful receipt unit test mocks only the package digest because QA ZIP is evidence, not the 1,596 asset files. No CI executed.

## Same-run integration (do not dispatch before review)
1. Keep the existing `carvista-production` environment, run-attempt=1 and exact main SHA, A8 media review expiry, previous rollback pin, concurrency group `carvista-static-production`, and existing reviewer/approval policies. Do not rerun the superseded consolidated workflow.
2. Use read-only GitHub API metadata and the three pinned archives. Fetch signed ZIP URLs without forwarding API credentials. Save under one evidence directory as qa.zip, previous.zip, previous-pre.zip, qa-run.json, previous-run.json, qa-artifact.json, previous-artifact.json, previous-pre-artifact.json. Run the new script's `archive-check`.
3. Use exact candidate checkout, exact lockfile and existing build/asset checksum recipe from successful #50637314626; use repair manifest, preserve approved asset hashes, compare live sitemap, remove the audit-only root release manifest from actual deployable assets. Do NOT run old copied/replaced browser code. Reconstruct package exactly; compare digest to the previously tested 1,596 file inventory.
4. Generate receipt in the new run using `receipt-write` with actual GITHUB_SHA/RUN_ID/RUN_ATTEMPT/REF, expected dispatch SHA, actual candidate checkout SHA, historical Worker pin, freshly read sitemap and actual package directory. Keep same-run evidence separately from the archived standalone QA. The receipt explicitly does **not** constitute formal preapproval.
5. Existing full gate has checks not explicitly present in the new isolated evidence (official facts/selected pages, SEO hubs, unplaced/purchase/GSC entries, growth/evening browser checks). Determine exact coverage by source and reports; where not proven equivalent, port to common safe guard and run only missing checks. The candidate's `staged-reviewed-routes-browser.mjs` and `audit-purchase-break-even-local.mjs` are deliberately loopback-only. Do not remove/replace network interception with plain route.continue or run legacy scripts on live origin. Any explicit live-safe variant must preserve guard, exact origin, GET/HEAD, no redirect follow-through, no service workers, ad/analytics mock or block, no real clicks.
6. On same-run protected deploy job, re-fetch pinned archive data and re-verify same-run receipt against identical rebuilt package and actual fresh live sitemap, using only approved `carvista-production` environment credentials. Verify current main again. Confirm active 100% Worker and exact previous version availability using read-only Cloudflare API before any change; confirm exact version again immediately before deploy. Historical proof cannot establish current active state. Preserve existing rollback and post-deploy gates; check all live URL/held/assets/canonical/hydrated/advertising conditions using safe reviewers. No unnecessary duplicate full isolated QA.
7. Use established rollback mechanism only following authorized deployment failure, restore captured version at 100%, verify original live sitemap/URL/assets and 64 ads. Never perform real rollback as a test of an unchanged production environment.
8. Earliest pinned artifact expiry is **2026-12-27 19:45:34 JST** (previous preapproval), not the candidate archive's later expiry. Fail closed on expiry or changed metadata. Latest displayed Actions allowance before this work was 4.27 USD equivalent; no new run here. Refresh usage before dispatch; reserve actual December 23/24/31 operations.

**HOLD:** No formal new same-run proof has been generated against actual rebuilt package. No live Worker/rollback version availability verification has occurred in this work. No new workflow has been installed or started. Additional protected-gate integration and missing safe reviewer coverage are required. Keep the existing protected gate unchanged until fully reviewed.

Owner action after readiness: authorize a single new fixed manual run and later approve that exact protected deployment only after preapproval proof matches. Do not approve or rerun the previous workflow.
