# CarVista six-placement repair on the existing 461 URLs

The production audit found the approved A8 creative in the raw HTML of all
six approved slots, but two standalone comparison scripts replaced the main
element during hydration. The visible count was **4/6**. The reviewed source
fix makes those scripts preserve their two prerendered main elements.

## Frozen scope and evidence

- Published baseline: 461 URLs, active Worker version
  `424b34ef-ce77-452e-8ffa-47829793377d` from protected run
  [47817098025](https://github.com/Nandemo-lab/car-evolution/actions/runs/47817098025).
- Original publication source: `8aec0800be174c069050e08f37b9ab34279119e4`.
  Repair-only source: `a0267e240bb81c75bdca82608933d23691ffc32a`,
  with that original commit as its direct parent. Its only changed paths are
  `src/voxy-80-zenki-kouki.js`, `src/tanto-la600s-vs-la650s.js`,
  `vite.config.js`, and the non-shipping browser check
  `scripts/affiliate-dom-gate.mjs`. No development URL or official comparison
  record is imported. The site build still has 995 source candidates.
- The six-page DOM check uses the already approved exact A8 anchor and pixel,
  requires **one visible placement on each of six pages**, disallows duplicate
  placements and confirms Gulliver remains disabled. It intercepts A8 requests
  during QA to avoid generating artificial impressions.
- Isolated CI [run 47842893503](https://github.com/Nandemo-lab/car-evolution/actions/runs/47842893503)
  must succeed before the protected production job accepts this source. Its
  repair package retains the exact live sitemap: 461 included, zero new URLs,
  534 deferred routes as 404 without redirects. It browser checks all 461 and
  all six hydrated advertisements. Local source build passed 944/944 tests,
  995 site URLs and content audit errors 0.

## OWNER review and protected rollback

Review this independent PR and merge its two workflows only after the isolated
CI is green. Dispatch the manual workflow on `main` using the exact reviewed
main commit SHA and the pinned prior Worker ID above. `carvista-production`
requires its existing OWNER reviewer; the job's direct URL can be supplied
after dispatch. This PR does not deploy by itself.

The job rebuilds and stages the frozen repair source, captures the active 461
Worker immediately before deployment and rejects any version drift. It audits
every live URL, self-canonical, approved images and fonts, TOP assets, all 534
withheld 404s and the six hydrated ad slots. On failure after deployment it
rolls back to the captured Worker, verifies the prior sitemap and HTML on the
two affected pages, all URLs, images and fonts, and confirms the active Worker
version. Existing Cloudflare plan, routes and DNS are unchanged.

The separately drafted third-wave PR #539 remains frozen at source `37ba1da1…`
and its own 200 URL manifest. After this 461 repair succeeds, its currently
pinned previous Worker ID will no longer be active; update that input and
guard with the **actual successful hotfix Worker ID**, rerun its isolated
checks, and obtain separate OWNER approval before a 461 → 661 release.
