# CarVista offline Chromium UX audit (local-only)

No production deploy, Actions, external ad clicks, or external browser fetches.

## Runtime reproduction

The platform wrapper /usr/bin/chromium points to a missing executable, and the Playwright CDN was unavailable. The public npm registry provided a pinned binary package without executing install scripts:

    mkdir -p audit/browser
    runtime=$(mktemp -d /tmp/carvista-browser.XXXXXX)
    printf '%s\n' "$runtime" > audit/browser/runtime-path.txt
    npm pack --ignore-scripts --pack-destination "$runtime" @sparticuz/chromium@158.0.1 --json
    # npm pack integrity (sha512, exactly):
    # Dke+49EVhHZTFiaNV65V7+U0WCQMvQp1cDSs14zy5lSPu5hQgkv0Z13L9JOCfTKMGImHEhN9R/BlOugLE+G5Vw==
    tar -xOf "$runtime/sparticuz-chromium-158.0.1.tgz" package/bin/chromium.br |
      node -e "process.stdin.pipe(require('node:zlib').createBrotliDecompress()).pipe(process.stdout)" > "$runtime/chromium"
    chmod 700 "$runtime/chromium"
    "$runtime/chromium" --version

Observed runtime: Chromium 158.0.8127.0; Python Playwright preinstalled. Binary and package remain under temporary runtime path only. Not a production dependency; do not commit the binary or package. If runtime download, version, integrity or launch fails, do not label a browser test successful.

## Representative comparison screens and operations

Use complete staged deployment directories containing HTML, JS, CSS, local images/font resources, sitemap and phase-n-visibility guard; HTML-only snapshots cannot support real rendering/hydration.

    python audit/browser/audit_browser.py --baseline exact-checkout/staged-base-local --candidate exact-checkout/staged-ux-local --compare-only --output audit/browser/compare-run

Omit --compare-only for home, vehicle, fixed comparison, parking tool, insurance guide and comparison hub at all four viewport sizes (375x812 / 390x844 / 430x932 / 1440x1000). Comparison hub interactions: choose VOXY generations, compare images/specs, open collapsed specs, switch left/right, open verified purchase filter, add three WLTC candidates, enter synthetic fixture values, calculate 5-year total, toggle mode. No real purchase input.

## Full sweep at 390x844 (up to 4 concurrent local pages)

    python audit/browser/audit_browser.py --candidate /path/to/staged/final --full --workers 3 --output audit/browser/final-mobile

File browser-pages.jsonl is an incrementally flushed one-record-per-path ledger; choose a new output directory for each run. A final JSON report records counts. The browser completes only on the 1,018 distinct URLs in staged sitemap, validates hydrated stage guard, canonical, H1, horizontal overflow, eager images and local asset misses. Navigation resources are fulfilled directly from that exact staged release. No omitted URL is loaded as an ordinary page by this script; the release staging gate checks exclusions.

## Network

Every browser context uses a synthetic local hostname, route interception that fulfills **only** GETs from the local stage root, aborts all external requests, denies traversal, blocks service workers, closes sockets. Chromium background networking disabled, fail-closed proxy points at loopback port 9, DNS host resolver mapping denies resolution. No continuation of any request to a network. Counts are browser-intercepted attempts/aborts, not a packet-capture assertion. External affiliate links, pixels and telemetry can exist in DOM and are measured, never activated or forwarded.

## Limitations

- No real user test, production performance or CrUX data. 3/10/30s remain targets.
- LCP recorded in isolated lab environment with local resource fulfillment, not real public download timing.
- Layout-shift metrics are observed during the short lab sampling window; not a definitive real-user CLS value. Performance Event Timing is a lab event observation, **not INP** or a field measurement.
- Static DOM measures and touch-size/proxy checks do not substitute for full WCAG conformance or screen reader user testing.
- Retain baseline and candidate screenshot evidence: first viewport and comparison result. A visible ad anchor count is DOM visibility, not an actual paid impression or verified affiliate conversion.
