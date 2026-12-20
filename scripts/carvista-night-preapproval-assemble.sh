#!/usr/bin/env bash
# Review-only preapproval assembly for a new manually authorized protected run.
# This script cannot deploy, approve or roll back. Do not run until the OWNER
# authorizes the new run and the final protected workflow has been reviewed.
set -euo pipefail
test "$#" -eq 4 || { echo 'usage: preapproval-assemble CANDIDATE REVIEW EVIDENCE_DIR REVIEWER_TOOLS' >&2; exit 2; }
candidate="$(realpath "$1")"
review="$(realpath "$2")"
evidence="$(realpath -m "$3")"
tools="$(realpath -m "$4")"
readonly source='7f541b8054e04752da6924e9f15b6b2e7e9e6797'
readonly rollback='9b06fcfb-3f79-4880-bef2-586826cdb11c'
test "${GITHUB_REPOSITORY:?}" = 'Nandemo-lab/car-evolution'
test "${GITHUB_REF:?}" = 'refs/heads/main'
test "${GITHUB_RUN_ATTEMPT:?}" = '1'
test "${GITHUB_SHA:?}" = "${EXPECTED_SHA:?}"
test "${EXPECTED_WORKER:?}" = "$rollback"
test "${STAGE_RUN_ID:?}" = '50637314626'
test "$(git -C "$review" rev-parse HEAD)" = "$GITHUB_SHA"
test "$(git -C "$candidate" rev-parse HEAD)" = "$source"
test -z "$(git -C "$candidate" status --porcelain)"
test -z "${CLOUDFLARE_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CARVISTA_CF_DEPLOY_TOKEN:-}"
test -n "${GH_TOKEN:?read-only actions token required}"
test "$(gh api repos/Nandemo-lab/car-evolution/git/ref/heads/main --jq .object.sha)" = "$GITHUB_SHA"
test ! -e "$evidence"
case "$evidence/" in "$candidate/"*) echo 'evidence must be outside source/package' >&2;exit 1;; esac
mkdir -p "$evidence"
node "$review/scripts/fetch-carvista-night-pinned-evidence.mjs" "$evidence/pinned"
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" archive-check > "$evidence/archive-check.json"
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
)
grep -E '^# (tests|pass|fail) ' "$evidence/build.log" | tail -3 > "$evidence/build-summary.txt"
# Plain sitemap HTTP fetch only; no browser or third-party subresources.
curl --fail --proto '=https' --max-redirs 0 --retry 1 --max-time 20 https://carvista.jp/sitemap.xml -o "$evidence/live-sitemap.xml"
node "$candidate/scripts/staged-release-candidate.mjs" repair "$evidence/live-sitemap.xml" "$candidate/dist/sitemap.xml" "$candidate/dist" "$candidate/release-staged" "$source" "$candidate/docs/operations/production-baseline.json"
RELEASE_DIST="$candidate/release-staged" node "$candidate/scripts/audit-adsense-ownership.mjs"
node "$candidate/scripts/release-diff.mjs" "$evidence/live-sitemap.xml" "$candidate/release-staged/sitemap.xml" "$evidence"
cp "$candidate/release-staged/phase-n-release-manifest.json" "$evidence/phase-n-release-manifest.json"
cp "$candidate/release-staged/sitemap.xml" "$evidence/staged-sitemap.xml"
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" inventory-check --manifest "$evidence/phase-n-release-manifest.json" --diff "$evidence/release-diff.json" --live "$evidence/live-sitemap.xml" --staged "$evidence/staged-sitemap.xml"
rm "$candidate/release-staged/phase-n-release-manifest.json"
# Use fresh actual run variables and actual checkout, never the old run ID as
# a new approval. The Python receipt compares every package byte by digest.
receipt="$evidence/qa-reuse-receipt.json"
args=(--workflow "$GITHUB_SHA" --run-id "$GITHUB_RUN_ID" --attempt "$GITHUB_RUN_ATTEMPT" --ref "$GITHUB_REF"
      --expected-sha "$EXPECTED_SHA" --candidate-sha "$(git -C "$candidate" rev-parse HEAD)"
      --rollback "$EXPECTED_WORKER" --live "$evidence/live-sitemap.xml" --package "$candidate/release-staged" --receipt "$receipt")
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" receipt-write "${args[@]}"
# Install only previously used versions; supplementary runner starts one local Worker.
(
  unset GH_TOKEN GITHUB_TOKEN
  npm install --prefix "$tools" --no-save --package-lock=false playwright@1.64.1 wrangler@4.169.0
  ln -s "$tools/node_modules/playwright" "$candidate/node_modules/playwright"
  "$tools/node_modules/.bin/playwright" install chromium
  bash "$review/scripts/carvista-night-supplemental-run.sh" "$candidate" "$review" "$evidence/supplemental" "$tools"
)
python "$review/scripts/verify-carvista-night-qa-reuse.py" "$evidence/pinned" receipt-verify "${args[@]}"
python "$review/scripts/verify-carvista-night-supplemental.py" write "$evidence/supplemental" --receipt "$receipt" --workflow-sha "$GITHUB_SHA" --run-id "$GITHUB_RUN_ID" --attempt "$GITHUB_RUN_ATTEMPT" --proof "$evidence/supplemental-proof.json"
# Ref remains fixed before artifact can be uploaded. Keep build log outside
# the artifact (existing CI logs are sufficient), and treat this package as
# no formal deployment permission. Active rollback pin and existing guarded
# live baseline still need the protected job's independent verification.
test "$(gh api repos/Nandemo-lab/car-evolution/git/ref/heads/main --jq .object.sha)" = "$GITHUB_SHA"
echo 'QA reuse + supplemental evidence assembled; formal protected approval remains required.'
