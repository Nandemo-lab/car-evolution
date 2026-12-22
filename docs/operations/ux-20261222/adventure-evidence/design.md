# CarVista — Driving Adventure / 2026-12-22

## Objective
Make discovering, comparing and choosing cars feel inviting, without sacrificing automotive editorial trust.
The owner's reference was the Mitsubishi Motors kids site: bold purpose-first choices, approachable color, distinct visual landmarks and a feeling of exploration. The reference site is not a design template; no source code, text, illustrations, logos, or assets from that site have been copied.

## Implemented
- Original homepage using existing approved CarVista VOXY visuals; search visible early, three distinct purpose-driven shortcuts for model year, manufacturer and comparisons; no intermediate reading required. Existing year/maker/vehicle search hooks and links retained.
- Original category-colored design: deep blue road background, warm gold comparison, ice blue guide, coral calculator/cost, mint vehicle. Light task-focused panels, rich text contrast, tactile mode/select controls, consistent rounded corners, visible focus and reduced-motion handling.
- New color scheme cascades exclusively through the eligible-route gate. Home uses its own scoped style; articles use their existing page-type layouts and factual content. The 27 locked routes intentionally retain the Phase 2 design/HTML; they are not silently included in the replacement.
- Independent CRO/browser reviewer found awkward narrow-title wrapping and pre-existing dim non-selected generation labels. The final source shortens the maker card, sets deliberate headline dimensions accenting its second line, shortens the mode label while retaining all horizons, restores current-state outline and nonselected text opacity on eligible vehicle pages.
- Existing Phase 2 individually reviewed content and validated diagrams retained: 105 editorial pages and 161 visual pages, plus four bespoke schematic diagrams, not invented dimensions.

## Safety
No production deploy, main merge, fixed-release candidate change, DNS/Worker change, or new paid service. Branch ux/20261222-driving-adventure. Phase 2 remains in ux/20261222-mobile-first-renewal. Production release remains OWNER approval only. All browser tests use exact staged local content with fail-closed network interception; no real ad clicks. Lab timing does not establish real-user LCP/CLS/INP or 3/10/30s user task completion.

## Source
4e3d7a066713fdb8d348ef6010ce50a0bc00eeb3. Phase 2 source: 72e264f0db59a7047391736c7caa0b8dacec6a5e. Phase 2 evidence: 47baa9131f3e22f32dc7708d454c6fd8396f05be.
