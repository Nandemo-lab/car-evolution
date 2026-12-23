# Independent review: photography consistency, responsive presentation and image payload

**Candidate:** hero-v15-stage2 (V2), compared to stage-v14-ga (V14 baseline)
**Result:** 92/100, pass (unchanged fixed rubric; baseline 68/100)

|Criterion|Baseline|V2|Assessment|
|---|---:|---:|---|
|Vehicle occupancy & anchor|15/25|23/25|All 43 share the same calculated wheel baseline; preserve naturally tall compact vehicle proportions. Visually centered.|
|Orientation & asset integrity|17/20|18/20|No generated/replacement asset or stretching; all 43 retain existing hydrated source. Native camera directions vary, some are more frontal; no claim of exact angle matching.|
|Lighting & backdrop|12/15|13/15|Studio style retained and source border feathered; still natural/pre-existing contrasts, reflections, faint rectangular vignette on some sources.|
|Responsive quality & copy legibility|13/25|24/25|Separate art/text, consistent mobile and desktop framing; all 86 hero browser screenshots inspected and no overflow/clipping attributable to frame. Longer titles and taglines wrap naturally, making hero height vary slightly.|
|Performance & provenance|11/15|14/15|No changed images; matching initial src/preload; lighter possible initial payload. Existing generated-illustration accuracy verification is partial, actual network/CWV not established by this audit.|
|Total|68/100|92/100|Pass|

## Scope and evidence

- Separate real headless Chromium baseline and V2 captures, 43 × 390px and 43 × 1440px: **86/86 successful for each**. External requests blocked; desktop/mobile emulation, not physical devices.
- All 12 requested models individually reviewed on both viewports: Noah, Prius, Kicks, Stepwgn, Vezel, CR-V, Insight, Super-ONE, Delica Mini, Pajero, Solio, Legacy, plus Voxy reference and the other 30 published models.
- All V2 loaded assets equal V14 hydrated hero assets on both viewports; all body widths fit viewport (scrollWidth exact viewport).
- Geometry based on visually estimated original body bounds, incl. wheels and excl. reflection: width occupancy in mobile artwork area 59.74–82.00% (mean 73.20%, Voxy 73.88%); desktop 80.09–90.00% (mean 88.78%, Voxy 90.00%); wheel anchor 83% mobile/84% desktop; no estimated body outside art area. The height cap explains smaller naturally tall car width (e.g. N-BOX); preserve vehicle proportions, not force width identical.
- Static hash diff 1,597 files each; 43 car HTML only changed, no new/removed/changed asset files. V2 HTML +149,464 bytes uncompressed aggregate, +36,873 gzip (858 bytes/page). Initial source file bytes across pages aggregate 18,576,704 -> 1,989,048 (89.3% smaller); correct matching initial src and preload 23/43 -> 43/43. These are byte proxies, not measured real-world network latency/CWV.
- V14 and V2 screenshots: baseline/, candidate-v2-all/. Same-scale before/after priority comparison JPGs v2-baseline-comparison-390-{1,2}.jpg and v2-baseline-comparison-1440-{1,2}.jpg. All model visual contact sheets: v2-mobile-complete{0,1,2}.jpg and v2-desktop-complete{0,1,2}.jpg.
- Existing imagery is generated/schematic with documented partial reference-based accuracy verification; did not revalidate exact make/year/trim against official photography or independently verify rights, only verified no new source or alteration. Existing native differences remain rather than redesign/retouch vehicles.

**Recommendation:** Pass V2 top-image design review. No further intrusive vehicle imagery changes needed. Retain V2 and the reusable body-bound framing profile. This evaluates the requested hero-image scope, not unrelated site features or live ads/SEO outside the hero.
