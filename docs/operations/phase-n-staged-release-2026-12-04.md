# Phase N staged production candidate

## Fixed scope

- Selection source: PR #455 head `c4850333c90a2dd36ef48572ed2ba8ca8083a5c1` (989 URLs / 2,300 official specifications).
- Current production baseline: source `8573baf161e99f1cd02734d5acd06cdafa38d997`, Worker `0369868e-637d-4241-a02b-156312e4f098`, 111 sitemap URLs.
- Fixed first stage: preserve all 111 live URLs and add the 150 source-backed URLs in `phase-n-staged-urls.json`; staged sitemap total 261.
- Deferred: 728 candidate URLs at the Phase N integrated 989-URL head. All 14 newly added LEGACY grade guides (eight 2006 guides and six 2005 guides) remain deferred from the first stage rather than displacing higher-scoring used-car and decision pages; their official data and pages remain in the full development candidate. The stage package gives a deferred path a temporary redirect only when it can resolve a relevant live vehicle page or an included decision hub. It never bulk-redirects unmatched paths to TOP. Unmatched direct access remains a genuine 404; CI fails if an included page links to such a path.
- Selection signals: manufacturer source links, purchase/used-car intent, exact year/model-code/grade identity, ownership cost, parking/cabin fit and decision-tool connection. A page without a recognized manufacturer source cannot enter the first-stage list.
- This record does not authorize production publication, an indexing request, DNS changes or advertising changes.

`scripts/staged-release-candidate.mjs package` re-fetches the live sitemap, requires the live URLs to remain in the built candidate, audits self-canonical/noindex/local images, creates the restricted sitemap and redirects, and binds its evidence to the exact SHA supplied at approval time. The protected manual deployment still requires `main`, a full matching SHA and OWNER approval in `carvista-production`; its default scope is `phase-n-staged`. `full-candidate` remains a separate explicit OWNER choice.

## Pre-publication decision

OWNER can approve once, by specifying the final integrated 40-character SHA and `phase-n-staged`. Before the protected environment is approved, confirm:

1. Candidate integrity and TOP/mobile checks are successful at that exact SHA.
2. Generated manifest reports 111 preserved + 150 added = 261, zero canonical/noindex/image/dependency errors, and records both relevant deferred redirects and unmatched genuine-404 paths.
3. Existing 357 approved images, seven reviewed images, VOXY hero, SERENA C26 HOLD, six Carnext placements, global ad kill switch and Gulliver-disabled state remain unchanged.

No unpublished URL is placed in the post-release indexing queue. `release-diff.mjs` derives the queue from the live sitemap immediately before the approved deployment and the staged sitemap.

## Post-publication verification (only after approval)

- Verify all 261 sitemap URLs return HTTP 200 and self-canonical; verify fonts and approved image bytes.
- Verify `robots.txt`, staged `sitemap.xml`, no unexpected `noindex`, internal links, images and representative deferred redirects.
- Submit the live sitemap through the normal Search Console workflow and request indexing only for selected important URLs that are already live. Record a request as submitted, not as indexed.
- Compare the Worker version and exact source SHA with the approval evidence. On failure, redeploy the recorded baseline source/Worker using the existing protected rollback procedure; do not change DNS.

## Comparable-generation correction

The candidate registers 140 generations, but `availableComparisonSpecs` shows 138 source-verified comparable generations. The two gaps remain Pajero generation index 0 (初代 L04系) and index 1 (2代目 V14/V24/V44/V46系ほか). No new official comparison material was added for either generation. Phase M's wording “比較可能140世代” conflated registered and comparable counts; do not repeat the investigation or report 140/140 until source-backed specifications exist. `audit-comparable-generation-coverage.mjs` now enforces registered 140, comparable 138 and those exact two gaps.

## Rollback boundary

The last OWNER-confirmed baseline remains source `8573baf161e99f1cd02734d5acd06cdafa38d997` and Worker `0369868e-637d-4241-a02b-156312e4f098`. The stage adds no database migration, DNS change or third-party write, so rollback is the existing protected deployment of that baseline followed by sitemap/canonical/HTTP verification.
