# Studio catalogue/hero parity — incident and release gate
Status: ISOLATED DEVELOPMENT ONLY; NOT APPROVED TO PUBLISH.

The 2026-12-23 Studio V17 release correctly replaced the vehicle-detail
hero artwork, but the homepage's static render and hydrated render both
called the legacy discovery map. Previous verification explicitly required
all non-vehicle pages to remain byte-identical; it therefore excluded the
very catalogue where the owner observed the discrepancy. Source width
alone does not prove a matched camera angle.

The home catalogue now gets every image URL and placement calculation from
the identical profile used by the detail hero. Missing profile is an error
rather than a silent fallback. Original images stay immutable. This does
not alter comparison/generation imagery or existing copy, URLs, ad slots,
tracking or controls.

Before any release:
- Verify every public vehicle's exact image digest and exact canonical
  route; static HTML and hydrated home DOM must use the same image as the
  detail hero. Exercise the catalogue at 375/390/430/1440px, all 43 models.
- Independently inspect full rendered catalogue screenshots and vehicle
  heroes together, not isolated width metrics. Review the direction, front
  face versus side, elevation, actual projected silhouette, natural body
  shapes/model identity, exposure and wheel-ground line. No horizontally
  flipped or stretched replacements. Reference is VOXY.
- Any placeholder, unknown car, different asset, crop, image drift or
  unresolved visual objection is a release blocker, even if automated
  technical checks pass. Record per-image exact SHA and three independent
  visual reviews. Do not promote a candidate simply because a job is green.
- Preserve all old hashed assets during an eventual staged transition; verify
  both new and old HTML with the overlapping assets. Confirm existing 1,018
  public URLs, 64 ad slots, 25 held routes, production-free plan and rollback.
- Obtain the owner's design/production approval under AGENTS.md and perform
  the actual post-release homepage + detail screenshot review. No new
  paid service or change of production routing is authorised by this branch.
