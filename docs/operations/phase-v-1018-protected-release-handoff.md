# CarVista 1018 protected release preparation (2026-12-16)
This is a draft-only implementation. Do not dispatch or merge until the exact active
fbd034a Worker version, reviewed workflow SHA and existing protected environment
have been independently confirmed. A null baselineWorkerVersion in the pin file
is intentionally fail-closed.

Reviewed evidence:
- Current protected production: fbd034ae9f60942de9f6c121b798ec57366a3406,
  run 49794625484 attempt 2 success, 1010 paths.
- Candidate source 138fcf32f19ddd4adf8adf91e4b2b81b30010330;
  isolation gate a9dff245d942cd0776b728ac325c221191bc80c2,
  successful run 49817531473, artifact 17010436102.
- Exact 1010 baseline path digest, 1018 staged sitemap bytes digest, selection bytes
  digest and prior/stage run IDs are in phase-v-1018-production-pin.json.
  The only eight candidate additions are those in the reviewed fixed selection.
  All 24 others, including sale funding and Rex/Raize, must remain withheld.
- Do not merge the old source workflow or overwrite either pinned candidate.
  Only this release preparation concerns the eventual 1018 publish.

Before an OWNER approval:
1. Read Cloudflare carvista-static Deployments; verify the active deployment is one
   version with 100% traffic, correlates to the successful fbd034a release, and
   is recorded as the exact rollback UUID in the reviewed pin. Never use a
   previous deployment's rollback UUID. If the source correlation, UUID or
   protection cannot be established, stop.
2. Review this implementation and all CI/checks; only integrate this isolated
   release workflow if the existing review and deployment protections are intact.
   Verify there are no concurrent production jobs. Existing Workflow SHA,
   stage run and rollback UUID inputs are mandatory.
3. Use the main-only manual workflow phase-v-1018-deploy.yml with the exact
   reviewed main SHA, stage run 49817531473 and exact current Worker UUID.
   OWNER approves the existing carvista-production deployment environment.
   Do not bypass approval or configure automatic publishing.

The workflow checks the pinned GitHub source/stage/previous production run,
the exact live baseline and staged sitemap, every selected and withheld URL,
approved images and fonts, browser layout, six existing advertisements, seven
prior edited official facts, and the local Worker runtime. Browser audits block
all third-party traffic, including advertisement and analytics requests. The
published package excludes the audit manifest. The active Worker version is
checked twice before deployment and again after audit. Bounded transport
retries never excuse HTTP/canonical/hash errors; only the existing exact edge
test admits one initial transient 404 retry. Any deploy or post-deploy error
triggers rollback to the captured 1010 Worker and restoration checks. A
runner disappearance or forced cancellation may prevent automatic recovery;
the rollback UUID and protected manual restoration procedure must remain
available. Do not report publication before the protected job passes.

Pre-draft verification: eight node:test safety cases; actual artifact 17010436102
manifest, 1018 sitemap, diff and selection matched the new verifier against the
exact 1010 baseline; reviewer overlays applied to the pinned source scripts;
YAML, bash and Node syntax validated. No production dispatch, deployment or
Cloudflare changes were performed by this preparation. Real protected runtime
and Cloudflare credentials are only verified during the future approved job.
