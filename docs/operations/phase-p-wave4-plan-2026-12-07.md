# CarVista fourth-wave isolated candidate

- Development source frozen at `039a5739862a3b894d5c630d961fbe705caf1f5a`:
  996 candidate sitemap URLs, separate from the earlier publication source
  `37ba1da18c3207631598c660cc6dddba5d49ed9f`.
- The second wave retains its fixed 200 paths. The third wave retains its fixed
  461 baseline and 200 selected paths. Their union is the exact 661-path
  simulated fourth-wave baseline. No path in either fixed list is replaced.
- `phase-p-wave4-urls.json` adds 200 paths for a total of **861 URLs** and
  defers 135 paths. A published page cannot link to a deferred path; those
  paths return 404 without a generic redirect in the isolated package.
- Of 335 remaining paths, 218 passed the official-citation, substantive
  purchase-decision, image and link boundary. The selected 200 have at least
  984 substantive characters, one official manufacturer source and five
  purchase terms by the selector's measured signals. Thirty selected pages
  cite one distinct official manufacturer URL; source count is a minimum,
  not a claim that the content is equally valuable. The full source build's
  duplication, exact-spec, orphan, images, ad and TOP audits remain required.
- Scores approximate search intent; they are not measured GSC traffic.
  Selection does not add pages or official specifications to the codebase.

The stage-only CI rebuilds the frozen development source, reproduces the fixed
manifest, packages and browser-checks all 861 URLs plus deferred 404s. It does
not publish, submit a sitemap, request indexing, change an advertisement, or
authorize a paid plan. Production currently follows the separately protected
second-wave and third-wave releases. A fourth-wave production workflow must
capture the **actual immediately prior 661 URL Worker version** and receive a
separate OWNER approval; the 461 URL Worker is not its rollback target.
