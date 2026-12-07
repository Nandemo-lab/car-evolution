# CarVista third-wave protected release handoff

This is the **461 → 661 URL** release only. The second wave's protected job
[`47817098025`](https://github.com/Nandemo-lab/car-evolution/actions/runs/47817098025)
completed successfully. The third wave requires its own OWNER approval. Its
workflow and this handoff remain on a draft PR pending independent review;
neither merging the PR nor dispatching a production job is authorized here.

## Frozen inputs

- Publication source: `37ba1da18c3207631598c660cc6dddba5d49ed9f` (995 full candidate URLs).
- Second-wave source: `8aec0800be174c069050e08f37b9ab34279119e4`, fixed 200 URLs.
- Third-wave fixed manifest and selector: `039a5739862a3b894d5c630d961fbe705caf1f5a`,
  `docs/operations/phase-o-wave3-urls.json`. The source SHA and selection SHA
  serve different purposes; later development work must not silently replace either.
- Isolated browser and content review: successful [run 47817499006](https://github.com/Nandemo-lab/car-evolution/actions/runs/47817499006),
  head `e5ddd0257be2564b9c709a4def2f65014da4a70f`.
- Exact scope: 461 live URL paths preserved, 200 selected paths added, 661 total;
  334 deferred paths remain 404 with no redirects. No new ad slot, image, design,
  Cloudflare plan, route, or DNS changes are part of this release.
- The completed 461-URL release's active Worker version is pinned to
  `424b34ef-ce77-452e-8ffa-47829793377d`. The workflow rejects any input
  override or currently active Worker that differs from this ID before release.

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
