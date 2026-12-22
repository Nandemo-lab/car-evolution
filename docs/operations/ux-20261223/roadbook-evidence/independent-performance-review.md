# Independent local performance profiling
Reviewed staged-phase2-local, staged-adventure-final-local (Phase3), and parent's immutable staged-performance-experiment-local. Actual Chromium 158.0.8127.0. All browser requests served by the established synthetic local route guard; external requests aborted. No CI, deploy, GitHub write, or paid service.

## Observed bottlenecks and limitations
- Phase3's added independent adventure CSS is 8,291 bytes, repeated inline across applicable pages. On About, VOXY, and parking pages, removing this tail makes generated HTML byte-identical to Phase2. The hub has one additional mode wording difference. External dependency hashes on these non-home pages are unchanged. Home main CSS grew from 13,028 to 29,584 bytes.
- CDP LCP element is an image on VOXY (#hero-image, actual runtime /images/top-cards/reviewed-20261202/voxy.webp), and text on About (body paragraph), comparison hub (H1), parking (lead paragraph). VOXY originally requested the actual hero after runtime JS, not at initial HTML discovery.
- Parking dynamically inserts all verified choices into a native select before completion, with ~19,100 DOM nodes observed; representative layout durations range from ~0.45s to nearly 2s depending sample/host load. This is an existing issue, not introduced solely by adventure styling. Avoid deleting real option data. Consider search-first lazy/batched option rendering, direct-spec restoration and manual mode being instant; verify query selection, persisted candidate and calculation flows before release.
- Lab measurements exhibit large host jitter. Do not attribute all initial LCP shifts to the 8KB CSS. FCP/LCP may use fallback text before custom WOFF2 completes. Local mocked network and browser interception do not model production cache, real download timing, or CrUX. No INP/field data.
- Prior Phase3 seven representative LCP medians rose relative to Phase2. The later profile runs use different wait/window and additional CDP instrumentation, so do not combine samples between runs.

## Experiment 1: preserve design while reducing style work
Separate hardlink-cloned immutable assets and atomically-replaced selected HTML copies only. Four variants: explicit body hook replacing body:has, prune only explicitly irrelevant route-specific selectors, shared stylesheet for adventure tail, or both trim and shared. Tail 8,288 bytes after body hook, ~5.4–6.4KB after route filtering. 48 samples across four representative pages, six builds/variants, two repetitions. All gate checks passed; 16/16 variant/control first-view screenshots exact RGB pixel parity, and complete selected layout/style/anchor signature equality. Screening n=2 LCP gains are inconsistent (e.g. VOXY Phase3 690→492 body hook/510 trimmed, About 162→116 body hook, but parking 174→212 body hook). Shared stylesheet adds an extra cold blocking GET and cache benefit was not measured. Favor explicit body hook/pruning ahead of unconditional CSS externalization.

## Experiment 2: parent optimization
Parent's immutable optimized stage prunes route styles, minifies prior inline CSS and uses explicit body hook plus verified runtime hero preload. 63/63 local browser gates passed: seven representative pages × three builds × three repetitions. Each page's first-view RGB screenshot is pixel-identical to Phase3 and selected DOM signatures are byte-identical (25–319 selected elements). HTML transfer estimate by gzip level 6 (not actual production Cloudflare transfer) reduced 1.5–2.5KB in all seven. VOXY actual hero GET began at 25/17ms (link) vs 517/384ms (dynamic img) in first two matched controls; completed 163/201 vs 600/571ms. Hero resource discovery improvement direct, though LCP still depends on JS and layout.

| Page | Phase2 median LCP (ms) | Phase3 median LCP | Optimized median LCP |
|---|---:|---:|---:|
| Home | 460 | 368 | 436 |
| About | 104 | 148 | 240 |
| Compare hub | 228 | 228 | 228 |
| VOXY | 988 | 640 | 648 |
| Fixed comparison | 508 | 556 | 224 |
| Parking | 480 | 204 | 356 |
| Maintenance budget | 228 | 252 | 176 |

Compared with Phase3: 2 improved, 1 unchanged, 4 increased in this small, variable lab run. We cannot claim global loading improvement. Optimize payload/resource discovery objectively, repeat exact final-stage browser validation.

## Experiment 3: one critical text font preload
Separate clone of parent's optimized stage. Added one existing local font preload within head start: About, Parking, Maintenance budget: Regular; Compare hub (H1): Bold. HTML link attributes rel=preload, as=font, type=font/woff2, href=/fonts/ZenKakuGothicNew-Regular.woff2, crossorigin (substitute Bold for compare hub). 24/24 gates passed (four pages × two variants × three repeats); exact RGB pixel parity and selected DOM signature equality all four. Preloaded resource begins 13–26ms, no duplicate font resource row observed. Other weights still discovered by CSS. Local LCP median optimized→font preload: About 208→132ms, Compare 224→180ms, Parking 240→208ms, Maintenance 172→156ms. Promising but only 3 samples each; production network competition unknown. Consider narrowly scoped preload to verified text-LCP routes only, retain lock gating, avoid indiscriminate font preloads on image-led pages.

## Evidence
- audit/browser/perf-experiment-round1-verified/profile-summary.json, profiles.jsonl, PNG and layout signatures
- audit/browser/perf-parent-stage-profile/profile-summary.json, profiles.jsonl, PNG and layout signatures
- audit/browser/perf-font-profile/profile-summary.json, profiles.jsonl, PNG and layout signatures
- audit/browser/prepare_perf_experiments.py and profile_perf_experiments.py
- audit/browser/perf-lab-stages/ are temporary test stages (do not publish or commit); original stages unchanged.
