#!/usr/bin/env bash
# Guarded live browser/HTTP inspection, never deploys or sends real ad traffic.
set -euo pipefail
test "$#" -eq 5
candidate="$(realpath "$1")"; review="$(realpath "$2")"; evidence="$(realpath "$3")"
mode="$4"; reports="$(realpath -m "$5")"
readonly origin='https://carvista.jp'
test "${GITHUB_REPOSITORY:?}" = Nandemo-lab/car-evolution
test "${GITHUB_REF:?}" = refs/heads/main
test "${GITHUB_RUN_ATTEMPT:?}" = 1
test "$(git -C "$candidate" rev-parse HEAD)" = 7f541b8054e04752da6924e9f15b6b2e7e9e6797
test "$(git -C "$review" rev-parse HEAD)" = "${GITHUB_SHA:?}"
test -z "${CLOUDFLARE_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CARVISTA_CF_DEPLOY_TOKEN:-}${GH_TOKEN:-}${GITHUB_TOKEN:-}"
mkdir -p "$reports"
# Every browser script uses the fixed source guard. Only reviewer overlays
# are copied to scripts/, never to release-staged/ or other published assets.
for file in "$review"/scripts/night-guarded-*.mjs; do
  cp "$file" "$candidate/scripts/"
  cmp "$file" "$candidate/scripts/$(basename "$file")"
done
cp "$review"/scripts/night-live-release-{static,transport}.mjs "$candidate/scripts/"
git -C "$candidate" diff --exit-code HEAD -- scripts/carvista-qa-network-guard.mjs
# Reviewer lifecycle adapter is outside the exact rebuilt public package.
cp "$review/scripts/night-qa-guard-lifecycle.mjs" "$candidate/scripts/"
cmp "$review/scripts/night-qa-guard-lifecycle.mjs" "$candidate/scripts/night-qa-guard-lifecycle.mjs"
node --check "$candidate/scripts/night-qa-guard-lifecycle.mjs"
node "$review/scripts/carvista-night-live-browser-overlay.mjs" "$candidate/scripts"
for file in "$candidate"/scripts/night-reviewed-*.mjs; do node --check "$file"; done
cd "$candidate"
case "$mode" in
  baseline|predeploy|restored)
    audit="$evidence/live-baseline"
    test -f "$audit/phase-n-release-manifest.json"
    static="$audit"
    ;;
  published)
    audit="$evidence/audit-manifest"
    mkdir -p "$audit"
    cp "$evidence/phase-n-release-manifest.json" "$audit/"
    cp "$evidence/staged-sitemap.xml" "$audit/sitemap.xml"
    static="$candidate/release-staged"
    ;;
  *) exit 2;;
esac
# Legacy baseline is immutable within this run; no manifest in actual assets.
test ! -e "$candidate/release-staged/phase-n-release-manifest.json"
timeout 240s env VERIFY_LIVE_IMAGES=1 RELEASE_DIST="$static" node scripts/night-live-release-static.mjs > "$reports/images-canonical.json"
timeout 240s node scripts/staged-release-http-gate.mjs "$audit" "$origin" > "$reports/http.json"
node "$review/scripts/affiliate-growth-production-gate.mjs" alias-http "$origin" > "$reports/aliases.json"
# Predeploy repeats only fresh static inventory. The same-run baseline browser
# report has already passed and Worker revalidation follows immediately.
if test "$mode" = predeploy; then exit 0; fi
timeout 600s node scripts/night-reviewed-staged-release-browser-gate.mjs "$audit" "$origin" > "$reports/browser.json"
timeout 360s node scripts/night-reviewed-managed-affiliate-authorized-gate.mjs "$origin" "$audit" 48 4 0 > "$reports/ads.json"
# Standalone HTML checks use actual baseline HTML (pre-deploy/restored) or
# exact rebuilt package after activation, not the unfiltered 1043 dist.
old_dist=''
if test "$mode" != published; then
  old_dist="$(mktemp -d "$candidate/legacy-browser.XXXXXX")"
  for path in voxy-80-zenki-kouki.html tanto-la600s-vs-la650s.html; do
    curl --fail --proto '=https' --max-redirs 0 --max-time 20 "$origin/$path" -o "$old_dist/$path"
  done
  mv dist dist-source
  ln -s "$old_dist" dist
else
  mv dist dist-source
  ln -s release-staged dist
fi
restore_dist(){ rm -f dist; mv dist-source dist; if test -n "$old_dist"; then rm -rf "$old_dist"; fi; }
trap restore_dist EXIT
timeout 180s node scripts/night-reviewed-affiliate-dom-gate.mjs "$origin" > "$reports/legacy-ads.json"
if test "$mode" != published; then
  timeout 180s node scripts/night-guarded-official-review.mjs "$origin" official > "$reports/official.json"
  exit 0
fi
timeout 150s node scripts/night-reviewed-staged-keep-replace-interactions.mjs "$origin" > "$reports/keep-replace.json"
timeout 240s node scripts/night-reviewed-staged-decision-interactions.mjs "$origin" > "$reports/ownership.json"
timeout 150s node scripts/night-reviewed-staged-balloon-loan-interactions.mjs "$origin" > "$reports/funding.json"
timeout 180s node scripts/night-reviewed-staged-affiliate-visibility-gate.mjs "$origin" > "$reports/visibility.json"
timeout 240s env MOBILE_QA_ORIGIN="$origin" node scripts/night-guarded-break-even-live.mjs > "$reports/decisions.json"
timeout 240s node scripts/night-guarded-reviewed-routes-live.mjs "$origin" > "$reports/reviewed-routes.json"
mkdir -p "$reports/supplemental"
timeout 180s node scripts/night-guarded-official-review.mjs "$origin" all > "$reports/supplemental/official.json"
timeout 240s node scripts/night-guarded-seo-hub-review.mjs "$origin" > "$reports/supplemental/seo.json"
timeout 300s node scripts/night-guarded-unplaced-entry-review.mjs "$origin" > "$reports/supplemental/unplaced.json"
timeout 180s node scripts/night-guarded-purchase-handoff-review.mjs "$origin" > "$reports/supplemental/handoff.json"
timeout 240s node scripts/night-guarded-priority-review.mjs "$origin" entries > "$reports/supplemental/entries.json"
timeout 300s node scripts/night-guarded-priority-review.mjs "$origin" gsc > "$reports/supplemental/gsc.json"
timeout 240s node scripts/night-guarded-64-growth-review.mjs "$origin" > "$reports/supplemental/growth.json"
timeout 180s node scripts/night-guarded-evening-review.mjs "$origin" > "$reports/supplemental/evening.json"
python "$review/scripts/verify-carvista-night-supplemental.py" live-check "$reports/supplemental"
