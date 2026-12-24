# Fresh official-source representative input (isolated, HOLD)
At 2026-12-24 JST the read-only remote ref check showed:
- production/verified-studio-catalogue-20261224 = f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b
- main (operations) = 253bc25bbd5e478275475e29416c20de6a0ee1f4
- codex/carvista-representative-five-20261224 = 9f27d2db4f24c0af19713566be13e83921294376

The preceding fixed design stage was NOT a fresh official-source build. Its raw N-BOX
markup (67,771 bytes) differs materially from official raw (38,693 bytes); Vite
runtime bundle hashes differ. Do not transplant old generated HTML/assets.

The new private input was reconstructed as follows:
1. Detached checkout of exact production SHA, reuse already-installed dependencies
   via symlink (no package install, no remote write). Apply the complete production→review
   source diff only for the seven native, previously verified purchase files specified
   in `official-reproduce.sh`. No change to car data, images, operational scripts, SEO
   metadata source or other page source.
2. Generate representative raw (5 routes plus 404 and public assets) with the
   five-entry Vite configuration and exact production Vite plugins. Actual build
   succeeded in 34.94s, 549 modules. 64/64 relevant native purchase unit tests passed.
3. Apply existing representative structural transformations directly to this raw,
   then B/selected/followup/breakthrough/journey composers; all intermediate
   directories freshly generated, no old output copied. Only interface transformation
   source is reused. This yields `.representative-preview/journey-official`.
4. Compare all 5 route HTML inventories (links, images including picture/srcset,
   form fields, metadata/canonical, title, structured data) and 85 unique approved
   image hashes to the fresh official raw and fixed operations-main floor:
   PASS. Prior stage had one distinct extra article loan link
   `/car-loan-three-five-ten-year-ownership.html` not present in official-derived
   input; preserve or restore purposeful article loan navigation in the final design
   if it was present before. Other lost prior-stage occurrences were duplicate links.

Reproduce from the review branch with locally available git objects, dependencies
and Python lxml (new absolute directory only):
```
bash scripts/carvista-r14/competition/rebuild/official-reproduce.sh /absolute/new/worktree
```
The live run used `official-base-20261224/.representative-preview/journey-official`
in the collaboration workspace. The helper is a transcription of the successful
commands, not rerun end-to-end a second time just for duplication.

Static representative checks do not substitute for the final release gates.
No full build, advertising/real-network validation, actual device test, final
sitewide browser check, five-member review or production deploy is claimed.
Preserve 27 SEO observation locks, 43-car floor and current operations main release
contracts; do not execute previous obsolete workflows. Adopt the chosen concept
from this official-derived input, not from the previous older built output.

The current helper applies the post-screening native car interaction patch
as well. The actual corrected formal-source build was rerun successfully
(7.35 seconds, warm environment); the native slider and generation/zoom
race correction are code, not altered generated bundles. All prior raw and
judged preview paths were retained.
