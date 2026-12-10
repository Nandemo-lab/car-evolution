# CarVista fourth-wave isolated candidate

- Development source frozen at `039a5739862a3b894d5c630d961fbe705caf1f5a`:
  996 candidate sitemap URLs, separate from the earlier publication source
  `37ba1da18c3207631598c660cc6dddba5d49ed9f`.
- The second wave retains its fixed 200 paths. The third wave retains its fixed
  461 baseline and 200 selected paths. Their union is the exact 661-path
  simulated fourth-wave baseline. No path in either fixed list is replaced.
- `phase-p-wave4-urls.json` adds 195 paths for a total of **856 URLs** and
  defers 140 paths. A published page cannot link to a deferred path; those
  paths return 404 without a generic redirect in the isolated package.
- Of 335 remaining paths, 218 passed the original official-citation, substantive
  purchase-decision, image and link boundary. Five of these passed structural
  checks but are now quality-held, leaving 213 eligible. The selected 195 have
  at least 984 substantive characters, one official manufacturer source and five
  purchase terms by the selector's measured signals. The full source build's
  duplication, exact-spec, orphan, images, ad and TOP audits remain required.
- Scores approximate search intent; they are not measured GSC traffic.
  Selection does not add pages or official specifications to the codebase.

## Content quality review of the original 861 candidate

The full 996 URL source build completed its 961 tests, and the content audit
checked 991 substantive pages: zero structural/duplicate-answer failures. A
second comparison checked every one of the original 200 new pages against the
996 source pages with 8-character shingles. The shortest selected body was
910 characters, there were no repeated lead answers, and the nearest pair's
overlap was 0.544 (below the automated failure threshold of 0.82). These are
structural signals, not proof of sufficient individual value.

Reading the highest-overlap comparison pages found repeated generic advice
(`二台を先に画像の印象だけで決めず`, shared photo caveats and test-drive checklists)
without enough vehicle-specific measurements or equipment distinctions to
answer their distinct search intents. The following five original selections
are held for a rewrite with exact official evidence, then editorial review:

| Held path | Specific gap to address before release |
| --- | --- |
| `/vezel-rv-cx5-kf-stroller-cargo.html` | Show model-specific cargo opening or stroller fit evidence; current example image is from a different VEZEL model year and is disclosed only as illustrative. |
| `/nbox-jf5-delicamini-ba-daytrip.html` | Replace generic weekend packing advice with equipment or load-space differences under matched seat positions. |
| `/nbox-jf5-spacia-mk94-family-cargo.html` | Separate rear-seat adjustment and luggage figures by exact grade, year and seat position. |
| `/spacia-mk94-wagonr-smile-parking.html` | Give both vehicles' verified heights and the chosen parking equipment conditions, not only a generic height reminder. |
| `/wagonrsmile-none-jg3-door-choice.html` | Specify actual door/opening constraints; the `none` slug also needs editorial cleanup. |

No held path belongs to the fixed 661 baseline. The other 195 previously
selected pages retain their order and content. No replacement page was added.
The 140 deferred routes, including these five, remain 404 in the isolated
package. This is an editorial delay, not a claim that official sources on the
held pages are false. The fourth-wave publication still needs separate OWNER
approval after the preceding production waves are verified.

The stage-only CI rebuilds the frozen development source, reproduces the fixed
manifest, packages and browser-checks all 856 URLs plus deferred 404s. It does
not publish, submit a sitemap, request indexing, change an advertisement, or
authorize a paid plan. Production currently follows the separately protected
second-wave and third-wave releases. A fourth-wave production workflow must
capture the **actual immediately prior 661 URL Worker version** and receive a
separate OWNER approval; the 461 URL Worker is not its rollback target.

## Publication block after the 461 URL affiliate repair

This 856 URL package is an **isolated selection candidate**, not a production
source. Frozen development SHA `039a5739…` predates the repair to two existing
Carnext hydration handlers; deploying it as-is would regress the approved six
placements to four in the browser. The successful 461 URL repair must be
confirmed first, then the third wave must publish its repaired source and pass
its 661 URL live checks. A future fourth-wave release must carry forward the
repair, reselect against the actual live 661 sitemap, repeat the full isolated
content/browser and hydrated six-placement gates, pin the then-active 661 URL
Worker for rollback, and receive separate OWNER approval. Its source SHA and
Worker version are not fixed by this PR. No workflow in this candidate PR has
Cloudflare deployment credentials or a deployment step.
