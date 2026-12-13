# Third-wave 404: evidence and remaining uncertainty

The failed protected [run 47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) used workflow head `6eb00dd88069fe074030394e6eeb9eea07eebc01`, frozen publication source `93b7bf20dbf4048979774110070f5df0f81db896`, and selection `4bffe3a54c59919d4543da112962942e5e7190b3`.

## Established by that run

- The fixed selection contained 461 existing paths plus 200 selected paths; the five failed pages were selected entries 40, 64, 84, 104 and 157, not baseline paths. The staged package contained 661 sitemap paths and 334 omitted paths.
- The candidate build, source tests, fixed selection, staged browser audit, 461-page live baseline audit, 364 protected image checks, and active 461 Worker check succeeded before deploy. The staged package's five HTML files existed; routing was `html_handling: none` and `not_found_handling: 404-page`, with exact `.html` paths rather than trailing-slash routes.
- Wrangler reported 383 uploaded files and 826 reused assets, then Worker version `97051d5e-7d3a-4302-a6eb-6f4812d72ea6`. About 23 seconds later, the complete 661-path production verifier reported **exactly five HTTP 404 responses** and five resulting canonical failures. The sitemap, other 656 paths, three fonts and all 364 protected images passed.
- The five paths were `/legacy-bl-2006-20i-vs-20r-at-running-cost.html`, `/legacy-bl-2006-20gt-vs-specb-5at.html`, `/legacy-bl-2005-20gt-vs-specb-at-tire.html`, `/alphard-20-2008-350x-vs-350s-ff-eight.html`, and `/alphard-20-2008-350g-vs-l-ff-seven-roof.html`.
- Automatic rollback restored Worker `b11d79b3-ac18-466e-85e6-d66fcc258fa4` at 100% traffic. All 461 previous URLs, protected images and fonts passed again. The current production sitemap remains 461 URLs.

The old verifier logged status and canonical only. It did **not** preserve the five response bodies, Cloudflare ray/cache headers, selected edge version, or a cache-bypassing comparison. Consequently neither upload success nor this log proves which Worker asset manifest served each failed request.

## Hypotheses, not established causes

Cloudflare documents that a Worker version owns an asset manifest and that deployment configuration propagates among edge locations; a path can temporarily return 404 when the selected manifest lacks it ([version-skew documentation](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/)). That mechanism is consistent with a new sitemap and five missing new paths, but the 23-second timing and path-specific failures do not identify the serving version. A stale cached response, an asset-manifest inconsistency, or a path-specific delivery problem also remains possible. The local Wrangler Worker check introduced in [PR #612](https://github.com/Nandemo-lab/car-evolution/pull/612) passed all 661 paths; it narrows the difference to live delivery but cannot reproduce the historical edge.

## Added independent observation

The delayed read-only workflow runs only after the protected third-wave run at head `5dc2e3826c025975490535def04a67a714f6124b` concludes successfully. Five minutes later it checks that the live sitemap starts with the fixed 661 paths and audits **every one of those paths**, recording HTTP status and canonical. An independently approved fourth wave may have advanced the sitemap to 856 during the delay; the audit records that count without raising a false mismatch if the original 661-path prefix remains intact. It always records the original five response headers and hashes. Any failed path receives an additional request with explicit `Cache-Control: no-cache` and `Pragma: no-cache`; both responses and Cloudflare headers are saved as a short-lived Actions artifact. A difference would support cache involvement, not prove it. The workflow has no Cloudflare credentials, deployment step, rollback or protected-environment access. It complements the immediate full audit/diagnostics in PR #612 and the weekly full-sitemap monitoring in PR #627.
