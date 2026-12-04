# Phase N first release: mobile overflow repair candidate (unpublished)

## Observed regression

After the authorized 261-URL release, the production mobile gate observed horizontal overflow on `/cars/prius.html`, `/cars/freed.html`, and `/cars/vezel.html` at 375/390 px, and on Prius/Vezel at 430 px. The current Worker is `69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5`. The first-stage source SHA was `46c3849dde0dbe1be5d07c5798c0f9fe91d70f79`; the successful protected run was [47252960541](https://github.com/Nandemo-lab/car-evolution/actions/runs/47252960541). No rollback or repair has been deployed.

Direct inspection of production Prius found bare 1740 px `<img>` elements under `.vehicle-guides-grid`. Deferred guide cards were stripped of their `<a>` element while preserving child images. The existing CSS sizes `.vehicle-guides-grid a > img` to 108 px, so it cannot size images after their anchor is removed. The old main mobile CI also expected an unrelated mock link inside the Carnext wrapper to be counted as an A8 click; the released handler correctly counts no partner event. That test expectation is corrected separately in the stage-only PR #513.

## Minimal proposed repair

Source branch `codex/phase-n-stage1-overflow-hotfix-20261204`, fixed SHA `1f795bbf12c075c01cd0f43736434388edd2df2b`, changes only `scripts/staged-release-candidate.mjs` and its tests from the first-release source. When a deferred guide card carries an image, the packager and its hydration-time guard remove the whole unpublished card. Ordinary text-only inline anchors still become plain text. This preserves all 261 published URLs, leaves the existing sitemap bytes identical, adds zero URLs, retains the 728 deferred URLs as 404s and uses zero blanket redirects. Source image bytes, TOP stylesheet hash, existing six Carnext placements and Gulliver-disabled state remain unchanged.

Local targeted tests pass. A full Cloudflare build returned 918 tests passing with static content/image/affiliate audits successful. The isolated repair package reports `live=261, added=0, staged=261, deferred=728, redirects=0, removedDeferredLinks=740`; the packaged sitemap is byte-identical to the current live sitemap and source image hash files validate. This is only an isolated candidate. The separate [stage-only review workflow](../../.github/workflows/phase-n-stage1-repair-verify.yml) must pass full 261-page hydrated/browser checks plus 375/390/430 px regression checks before any approval request. The workflow has no deployment credentials, no deploy step and no DNS or indexing action.

## Future release boundary and rollback

This repair is a distinct production change and requires separate OWNER approval, an exact reviewed workflow SHA, and the `carvista-production` protected-environment approval. The separate [manual repair workflow](../../.github/workflows/phase-n-stage1-repair-deploy.yml) is prepared for main-only `workflow_dispatch`; this review PR does not run it. Immediately before any deployment, it captures and strictly checks the active Worker version and asserts that the live sitemap is still the exact 261 URLs. The intended rollback target is the captured current 261-URL Worker version (`69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5` at preparation time), never the previous 111-URL Worker `0369868e-637d-4241-a02b-156312e4f098`. After a separately authorized deploy, it verifies all 261 HTTP/canonical/image responses and the four affected mobile pages; a failing postlive check automatically restores the captured Worker. The unchanged sitemap does not need another indexing submission.

This record is preparation only. No production deployment, new ad, DNS change, added billing or Google submission is authorized here.
