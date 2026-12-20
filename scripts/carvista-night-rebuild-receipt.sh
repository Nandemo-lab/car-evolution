#!/usr/bin/env bash
# Identical build and inventory assertions in preapproval and protected jobs.
# This script never deploys; the protected job passes its downloaded receipt.
set -euo pipefail
test "$#" -eq 5
candidate="$(realpath "$1")"; review="$(realpath "$2")"; evidence="$(realpath "$3")"
mode="$4"; receipt_path="$(realpath -m "$5")"
readonly source='7f541b8054e04752da6924e9f15b6b2e7e9e6797'
test "$mode" = receipt-write || test "$mode" = receipt-verify
test "${GITHUB_REPOSITORY:?}" = Nandemo-lab/car-evolution
test "${GITHUB_REF:?}" = refs/heads/main
test "${GITHUB_RUN_ATTEMPT:?}" = 1
test "${GITHUB_SHA:?}" = "${EXPECTED_SHA:?}"
test "${STAGE_RUN_ID:?}" = 50637314626
test "${EXPECTED_WORKER:?}" = 9b06fcfb-3f79-4880-bef2-586826cdb11c
test "$(git -C "$review" rev-parse HEAD)" = "$GITHUB_SHA"
test "$(git -C "$candidate" rev-parse HEAD)" = "$source"
test "$(git -C "$candidate" rev-parse HEAD^{tree})" = f88f49ddb8741b8edbc59c18fd9272a0c794e26a
test "$(node --version)" = v22.23.5
test -z "$(git -C "$candidate" status --porcelain)"
test -z "${CLOUDFLARE_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CARVISTA_CF_DEPLOY_TOKEN:-}"
test -n "${GH_TOKEN:?}"
test "$(gh api repos/Nandemo-lab/car-evolution/git/ref/heads/main --jq .object.sha)" = "$GITHUB_SHA"
test ! -e "$candidate/release-staged"
if test "$mode" = receipt-write; then test ! -e "$receipt_path"; else test -f "$receipt_path"; fi
# Reproduce the exact reviewed build. The existing build command runs the
# repository's mandatory tests; do not run a duplicate full browser sweep.
(
  cd "$candidate"
  unset GH_TOKEN GITHUB_TOKEN
  node scripts/render-powertrain-guides.mjs --slug=voxy-90-gas-vs-hybrid-choice --check
  node scripts/render-powertrain-guides.mjs --slug=sienta-10-gas-vs-hybrid-choice --check
  npm ci
  node scripts/generate-buyer-decision-guides.mjs --check
  npm run build:cloudflare > "$evidence/build.log" 2>&1
  sha256sum --check --status docs/operations/approved-asset-sha256.txt
  sha256sum --check --status docs/operations/top-reviewed-assets-sha256.txt
  sha256sum --check --status docs/operations/top-hero-asset-sha256.txt
  test "$(git hash-object src/design-system.css)" = ff2b3ac75fe66016f0bc44030a62dfdcbb0ae3c6
  # Exact GitHub source blob is identical to the already-published 64-slot
  # affiliate configuration; prepared inspection program remains inactive.
  test "$(git hash-object src/affiliate.js)" = 9bc2e274d02fda37fb17d60f45710080b5dca0a6
  test "$(git hash-object docs/operations/seo-growth-27-lock-review-20261220.json)" = a5db404bf724697e4dccf630845e6894f863ebde
)
grep -E '^# (tests|pass|fail) ' "$evidence/build.log" | tail -3 > "$evidence/build-summary.txt"
printf '# tests 1593\n# pass 1593\n# fail 0\n' | cmp - "$evidence/build-summary.txt"
# Plain sitemap HTTP fetch only; no browser or third-party subresources.
curl --fail --proto '=https' --max-redirs 0 --retry 1 --max-time 20 https://carvista.jp/sitemap.xml -o "$evidence/live-sitemap.xml"
node "$candidate/scripts/staged-release-candidate.mjs" repair "$evidence/live-sitemap.xml" "$candidate/dist/sitemap.xml" "$candidate/dist" "$candidate/release-staged" "$source" "$candidate/docs/operations/production-baseline.json"
RELEASE_DIST="$candidate/release-staged" node "$candidate/scripts/audit-adsense-ownership.mjs"
node "$candidate/scripts/release-diff.mjs" "$evidence/live-sitemap.xml" "$candidate/release-staged/sitemap.xml" "$evidence"
cp "$candidate/release-staged/phase-n-release-manifest.json" "$evidence/phase-n-release-manifest.json"
cp "$candidate/release-staged/sitemap.xml" "$evidence/staged-sitemap.xml"
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" inventory-check --manifest "$evidence/phase-n-release-manifest.json" --diff "$evidence/release-diff.json" --live "$evidence/live-sitemap.xml" --staged "$evidence/staged-sitemap.xml"
# Lock membership is checked against actual staged and historical live URL sets.
python - "$candidate/docs/operations/seo-growth-27-lock-review-20261220.json" "$evidence/live-sitemap.xml" "$evidence/staged-sitemap.xml" <<'PYCODE'
import json, sys
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
locked = [row['path'] for row in json.loads(Path(sys.argv[1]).read_bytes())['lockReview']]
assert len(locked) == len(set(locked)) == 27
for filename in sys.argv[2:]:
    paths = {urlsplit(node.text).path for node in ET.parse(filename).findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
    assert set(locked) <= paths, filename
PYCODE
rm "$candidate/release-staged/phase-n-release-manifest.json"
# Use fresh actual run variables and actual checkout, never the old run ID as
# a new approval. The Python receipt compares every package byte by digest.
receipt="$receipt_path"
args=(--workflow "$GITHUB_SHA" --run-id "$GITHUB_RUN_ID" --attempt "$GITHUB_RUN_ATTEMPT" --ref "$GITHUB_REF"
      --expected-sha "$EXPECTED_SHA" --candidate-sha "$(git -C "$candidate" rev-parse HEAD)"
      --rollback "$EXPECTED_WORKER" --live "$evidence/live-sitemap.xml" --package "$candidate/release-staged" --receipt "$receipt")
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" "$mode" "${args[@]}"
