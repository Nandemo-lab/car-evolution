# Fifth wave protected release: 856 → 1,000 URLs

## Status

Draft preparation only. The fifth wave must not be dispatched until the protected fourth-wave 856 URL release has succeeded, its active Worker version has been captured, and the latest fifth-wave isolated CI on the exact selection commit has succeeded. This workflow uses the existing `carvista-production` OWNER review; no environment bypass is permitted.

The source is pinned to `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`. The reviewed selection adds 144 individually assessed routes to the fixed 856 baseline and leaves 36 unpublished, including the editorial holds. The selection is pinned to `2a4205ff85c75faaf079b2e64dd885635b2bc87d` (merged into the development branch at `12bf8d74741dd666085b49b59ba1566e4768d04e`). The full 1,000 route isolated CI succeeded in run `49131562312` on `0ba0f0bd42b3718d990cd6ee59059564d974e82f`; the only difference to the selected commit is the historical second-wave workflow. The selection manifest, selector, packager, and fifth-wave isolated workflow are byte identical. The later historical CI run `49132835715` on the selected commit also succeeded. Do not replace either pinned source with a branch name.

## Dependencies and approval sequence

1. Protected third wave succeeds and live 661 URL/asset checks pass.
2. Merge and dispatch the protected fourth-wave workflow only after that success. OWNER approves it separately. Capture its successful Actions run ID and its newly active 856 URL Worker version.
3. Confirm the live sitemap exactly matches all 856 paths in `phase-r-wave5-1000-urls.json`. A count alone is insufficient.
4. Review the fifth-wave workflow commit on `main`, then dispatch with that exact full SHA, the successful fourth-wave run ID, and the active 856 URL Worker version. OWNER approves the fifth wave separately.

The workflow checks the fourth-wave run through GitHub's API for `workflow_dispatch`, `main`, the protected fourth-wave workflow file, and `success`. It checks Cloudflare for the exact active 856 Worker ID at 100% before any deploy. It rebuilds the pinned source and compares a regenerated selection byte for byte with the fixed manifest, audits the frozen 856 production baseline, packages exactly 1,000 paths, checks every path through the local Wrangler Worker asset runtime, checks the 36 omitted paths, then deploys. Afterward it checks all 1,000 live HTTP responses and canonical URLs, fonts, 364 protected images, hydrated routes and approved six affiliate slots, and every deferred 404.

If a postdeployment step fails, the workflow rolls back to the captured 856 Worker and checks all 856 previous HTTP routes, assets, sitemap and Worker version. A rollback failure or an inconclusive edge check requires manual investigation; do not proceed to later waves.

## Operational inputs to collect after the fourth wave

| Input | Source | Gate |
| --- | --- | --- |
| `expected_sha` | Reviewed `main` commit containing this workflow | Exact run SHA and checkout match |
| `successful_fourth_wave_run_id` | Successful protected fourth-wave Actions run | Workflow path, branch, event and conclusion |
| `expected_previous_worker_version` | 856 release's Cloudflare `Current Version ID` | Exact live deployment, 100% traffic |

The fifth-wave dispatch URL is available only when this draft workflow is reviewed and merged to `main`. Do not dispatch this draft or reuse an earlier Worker version.
