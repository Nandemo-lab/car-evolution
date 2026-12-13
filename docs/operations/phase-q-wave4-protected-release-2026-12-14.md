# CarVista fourth-wave protected release: hold pending stage 3

**Status on 2026-12-14 JST:** production is 461 URLs. The repaired 661 URL
third-wave [run 49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293)
is waiting for separate OWNER review. This 856 URL workflow must not be
triggered or approved now; no 661 Worker rollback version exists to pin yet.

## Fixed inputs and dependencies

- Repaired 999 URL source: `40c45197353abae230e0759cb54047fff115a7e8`.
- Fixed 856 selection and gates: `a1d5ce8b03e3fda1d01ab2b642785d43cb628451`,
  `docs/operations/phase-q-wave4-refresh-urls.json` in that ref. Its
  [isolated CI run 47871890840](https://github.com/Nandemo-lab/car-evolution/actions/runs/47871890840)
  succeeded. The original pre-repair `039a573…` source remains excluded.
- Scope: preserve the exact 661 published paths, add 195 source-backed paths,
  withhold 143 paths as 404. Five original editorial holds stay withheld.
- Third-wave run `49132327293` at workflow SHA
  `5dc2e3826c025975490535def04a67a714f6124b` must finish **successfully**
  before stage 4 can proceed. A different successful third-wave job requires
  a fresh fourth-wave review and workflow update.
- Live sitemap must equal the fixed baseline path for path, not merely contain
  661 entries. The active 661 Worker version must be read after stage 3 and
  supplied as the separate fourth-wave rollback pin. The old 461 Worker ID
  `b11d79b3-ac18-466e-85e6-d66fcc258fa4` is rejected explicitly.

## Protected release behavior

`.github/workflows/phase-q-wave4-856-deploy.yml` checks the reviewed main SHA,
third-wave and isolated CI outcomes, actual live 661 sitemap, official-source
boundaries, image and TOP checks, complete 856-page local browser and Worker
runtime checks, and the active Worker ID. It uses the existing
`carvista-production` protection and production concurrency gate. No new DNS,
route, plan, image, design or ad placement is part of the release.

After deploy, the job checks all 856 live HTTP responses and canonicals, the
364 approved images, three fonts, hydrated pages, six approved affiliate slots,
and all 143 withheld 404s. On failure after deployment, it restores the
captured 661 Worker and verifies the exact prior sitemap, all 661 HTTP paths,
approved assets and active Worker version. Production secrets are scoped to
this protected job, never the isolated candidate review.

## OWNER action after successful third wave

1. Let the third-wave protected job finish and inspect its complete live audit.
2. Capture the active **new 661 Worker version** from its deployment log/API;
   confirm the live sitemap is exactly the fixed 661 baseline.
3. Independently review and merge the fourth-wave workflow; supply its new
   full `main` SHA and captured 661 Worker ID when dispatching a new job.
4. Review that new job in `carvista-production` separately. Stage 3 approval
   is not stage 4 approval.

Until step 1 succeeds, the fourth-wave workflow remains an untriggered draft.
