# CarVista third-wave protected release handoff

This is the **461 → 661 URL** release only. The second wave's protected job
[`47817098025`](https://github.com/Nandemo-lab/car-evolution/actions/runs/47817098025)
completed successfully. The third wave requires its own OWNER approval. Its
workflow and this handoff remain on a draft PR pending independent review;
neither merging the PR nor dispatching a production job is authorized here.

## Frozen inputs

- Publication source: `93b7bf20dbf4048979774110070f5df0f81db896` (995 full candidate URLs).
- Second-wave source: `8aec0800be174c069050e08f37b9ab34279119e4`, fixed 200 URLs.
- Third-wave fixed manifest and selector: `4bffe3a54c59919d4543da112962942e5e7190b3`,
  `docs/operations/phase-o-wave3-urls.json`. The source SHA and selection SHA
  serve different purposes; later development work must not silently replace either.
- Repaired-source isolated browser and content review: [run 47848710529](https://github.com/Nandemo-lab/car-evolution/actions/runs/47848710529),
  head `4bffe3a54c59919d4543da112962942e5e7190b3`; success must be confirmed before release.
- Exact scope: 461 live URL paths preserved, 200 selected paths added, 661 total;
  334 deferred paths remain 404 with no redirects. No new ad slot, image, design,
  Cloudflare plan, route, or DNS changes are part of this release.
- The completed second-wave 461-URL Worker was `424b34ef-ce77-452e-8ffa-47829793377d`.
  The 461-URL Carnext repair [run 47845455271](https://github.com/Nandemo-lab/car-evolution/actions/runs/47845455271)
  succeeded with active Worker `b11d79b3-ac18-466e-85e6-d66fcc258fa4`, which this workflow now pins for its exact dispatch input and before deployment. The workflow rejects any input override or currently active Worker that differs from this reviewed pin before release.

## Additional editorial check of the 200 selected pages

The fixed source's 200 selected HTML files are byte-for-byte unchanged between
publication source `37ba1da1…` and the later development snapshot `039a5739…`.
An inspection of those selected bodies against the 996-route development
snapshot (which also contains all 995 frozen routes) found:

| Signal | Result |
| --- | ---: |
| Selected pages with a repeated lead answer | 0 |
| Shortest body after shared navigation/header/footer removal | 1,019 characters |
| Highest 8-character text overlap with another source page | 0.727 |
| Selected pages without a manufacturer source in the fixed manifest | 0 |

The closest twelve pages are 2005–06 Subaru Legacy BP/BL exact-grade decisions.
They share a layout and maintenance checklist, so wording similarity alone is
high. Direct reading of the closest BP and BL 2006 2.0GT/spec.B pair confirmed
distinct manufacturer individual-grade links for each side, body-specific
vehicle height and weight, 17/18-inch tire distinctions, and separate exact
comparison links. The parking-limit cluster also contains distinct official
model dimensions and calculations for each stated constraint. No page was
removed on this evidence; the 200 additions remain fixed. These checks do not
prove search demand or indexing. A future factual or editorial defect can still
hold an individual route before publication, with a newly reviewed manifest
and isolated CI rather than a silent replacement.

## Protected job and rollback

After independent review and third-wave authorization, merge
`.github/workflows/phase-p-wave3-deploy.yml` to `main` separately. Dispatch it
on `main` with the full reviewed **workflow commit SHA** and the pinned 461 URL
Worker ID shown above. The job checks both inputs again
inside `carvista-production`; the required OWNER reviewer approves that specific
job only after its direct run URL is available.

The workflow rebuilds the frozen publication source, reproduces the exact fixed
manifest from the live 461 sitemap, audits the 661-path package and captures the
live sitemap, TOP hero and fonts. It captures the active Worker version immediately
before deployment and rejects a version different from the reviewed input. It
then deploys to the existing Worker and verifies all 661 live HTTP responses,
self-canonicals, images, fonts, hydrated links and all 334 withheld 404s.

If deployment or live verification fails, the workflow rolls back to the captured
461 URL Worker version and verifies the restored 461 sitemap, HTTP responses,
canonicals, approved image hashes, fonts, TOP assets and active Worker version.
The upload artifact retains the sitemap difference and new-URL indexing queue.
Submitting that queue through the normal Search Console procedure is a separate
post-publication step; a request is not evidence of indexing.

## Reducing future approval steps

Keep the current `carvista-production` protected environment and its OWNER
reviewer for this third wave. A future automation of repeated releases needs one
explicit OWNER decision on the environment's reviewer/permission policy and
the exact scope allowed to run without a per-release approval. Build and
candidate CI may use read-only access; only the guarded production job may use
the existing Cloudflare deployment credentials. That job must still reproduce
the fixed manifest, pass content and browser gates, verify current live scope
and Worker version, and capture a tested immediate-prior rollback target.
No change to those protections or unattended production release is proposed
by this PR.

The repaired source changes only two existing page hydration handlers, the narrowly scoped prerender marker, and a DOM QA script. The isolated and protected jobs require all six approved Carnext placements after hydration, without duplicate creatives or Gulliver. The third wave still requires its own OWNER publication decision and protected job approval; successful 461 repair and this Worker pin do not authorize deployment.

## First protected attempt and propagation guard

[Run 47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059)
uploaded the fixed 661 package and created Worker version
`97051d5e-7d3a-4302-a6eb-6f4812d72ea6`. The live sitemap matched 661,
but the first full HTTP check found five newly selected HTML paths returning
404. All 364 protected images and the other checked URLs passed. The job
immediately rolled back to the captured 461 Worker
`b11d79b3-ac18-466e-85e6-d66fcc258fa4`, then verified the restored
461 sitemap and active Worker; the run remains a **failure**, not a release.

Cloudflare documents that a deployment change can take a few seconds to reach
all locations and that an old version's asset manifest can return 404 for a
newly uploaded path. The five 404s are consistent with this propagation, but
the first run did not record the newly active Worker through the API before
the public scan, so this is a likely cause rather than a proven one. The
guard now captures Wrangler's exact new version, requires the Cloudflare
deployment API to show that version at 100%, then repeats the **entire**
661-URL/canonical/font/364-image audit at most four times with bounded waits.
Any persistent failure still restores and verifies the captured 461 Worker.
No retry of the failed release is authorized merely by this code change;
the revised workflow requires CI and a new protected job review.

## Pending run removed and root-cause evidence still needed

The older approval-waiting [run 48672092651](https://github.com/Nandemo-lab/car-evolution/actions/runs/48672092651)
was **cancelled** on 2026-12-14 JST before OWNER review. Do not rerun or approve
it; its frozen source is identical to the failed publication source. The
packaged five files and their sitemap entries exist, and the failed run's
Wrangler upload reported success. This narrows the failure to live delivery,
but old/new edge asset manifests remain a hypothesis until response headers,
body hashes and the active Worker version are captured together.

The next guarded workflow writes `wave3-edge-diagnostics.json` to its evidence
artifact if a complete live audit fails. It records the five affected paths,
sitemap and controls, Cloudflare response headers and body hashes, packaged
hashes, and active Worker version **before** restoring the captured 461 Worker.
The diagnostic step cannot prevent rollback. Full 661 URL live checks and the
protection review remain required; this instrumentation alone is not a release
approval or proof of a fixed production route.

The live audit also records a diagnostic artifact after **each** failed full
attempt, even if a later attempt succeeds. This preserves a transient edge
failure that would otherwise disappear from the final success result.

Before production, the workflow also runs the packaged assets through Wrangler's
local Worker asset runtime and checks **all 661 HTTP responses**, canonicals,
three fonts and 364 approved images. This supplements the complete Chromium
check against the file server. A local runtime pass cannot prove global edge
propagation; the complete live audit and rollback still provide that gate.
