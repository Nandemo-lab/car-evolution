#!/usr/bin/env bash
# Credential-free supplemental reviewer: only the old requirements which are
# not explicitly covered by #50637314626. Run from protected workflow's
# preapproval job only, after exact package-reuse receipt has been generated.
# NO deploy, no production browser navigation, no external traffic in namespace.
set -euo pipefail
test "$#" -eq 4 || { echo 'usage: supplemental-run CANDIDATE REVIEW OUTPUT RUNNER_TOOLS' >&2; exit 2; }
candidate="$(realpath "$1")"
review="$(realpath "$2")"
output="$(realpath -m "$3")"
tools="$(realpath "$4")"
readonly source='7f541b8054e04752da6924e9f15b6b2e7e9e6797'
test "$(git -C "$candidate" rev-parse HEAD)" = "$source"
test "$(git -C "$review" rev-parse HEAD)" = "${GITHUB_SHA:?review SHA required}"
test "${GITHUB_REF:?}" = 'refs/heads/main'
test "${GITHUB_RUN_ATTEMPT:?}" = '1'
test "${GITHUB_REPOSITORY:?}" = 'Nandemo-lab/car-evolution'
test -z "${CLOUDFLARE_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CARVISTA_CF_DEPLOY_TOKEN:-}"
test -d "$candidate/release-staged"
test ! -e "$candidate/release-staged/phase-n-release-manifest.json"
test -x "$tools/node_modules/.bin/wrangler"
test -d "$candidate/node_modules/playwright"
case "$output/" in "$candidate/release-staged/"*) echo 'evidence must stay outside package' >&2;exit 1;; esac
mkdir -p "$output"
# All reviewer-only overlays are outside the actual deployable assets. No
# HTML, generated public JS or historical source is rewritten.
for name in official seo-hub unplaced-entry purchase-handoff priority evening 64-growth; do
  file="night-guarded-$name-review.mjs"
  test -f "$review/scripts/$file"
  test ! -e "$candidate/scripts/$file"
  cp "$review/scripts/$file" "$candidate/scripts/$file"
  cmp "$review/scripts/$file" "$candidate/scripts/$file"
  node --check "$candidate/scripts/$file"
done
# Use only the known exact source's shared guard, not any older helper.
git -C "$candidate" diff --exit-code HEAD -- scripts/carvista-qa-network-guard.mjs
# Reviewer lifecycle adapter is outside the exact rebuilt public package.
cp "$review/scripts/night-qa-guard-lifecycle.mjs" "$candidate/scripts/"
cmp "$review/scripts/night-qa-guard-lifecycle.mjs" "$candidate/scripts/night-qa-guard-lifecycle.mjs"
node --check "$candidate/scripts/night-qa-guard-lifecycle.mjs"
node --input-type=module - "$candidate" <<'NODE'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
const cfg=JSON.parse(readFileSync(join(process.argv[2],'wrangler.staged.deploy.jsonc'),'utf8'))
assert.equal(cfg.name,'carvista-static')
assert.equal(cfg.assets.directory,'./release-staged')
assert.equal(cfg.workers_dev,false)
assert.equal(cfg.preview_urls,false)
NODE
# Execute only inside loopback network namespace; no token is passed. The
# parent workflow must inspect receipt before and again after this step.
runner="$(mktemp)"
trap 'rm -f "$runner"' EXIT
cat > "$runner" <<'INNER'
#!/usr/bin/env bash
set -euo pipefail
candidate="$1";output="$2";tools="$3"
cd "$candidate"
"$tools/node_modules/.bin/wrangler" dev --local --ip 127.0.0.1 --port 4182 --config wrangler.staged.deploy.jsonc > "$output/worker.log" 2>&1 &
worker_pid=$!
trap 'kill "$worker_pid" 2>/dev/null || true' EXIT
ready=0
for i in $(seq 1 40);do
 if curl -fsS --max-time 2 http://127.0.0.1:4182/sitemap.xml >/dev/null;then ready=1;break;fi
 if ! kill -0 "$worker_pid" 2>/dev/null;then break;fi
 sleep 1
done
test "$ready" = 1
origin='http://127.0.0.1:4182'
timeout 180s node scripts/night-guarded-official-review.mjs "$origin" all > "$output/official.json"
timeout 240s node scripts/night-guarded-seo-hub-review.mjs "$origin" > "$output/seo.json"
timeout 300s node scripts/night-guarded-unplaced-entry-review.mjs "$origin" > "$output/unplaced.json"
timeout 180s node scripts/night-guarded-purchase-handoff-review.mjs "$origin" > "$output/handoff.json"
timeout 240s node scripts/night-guarded-priority-review.mjs "$origin" entries > "$output/entries.json"
timeout 300s node scripts/night-guarded-priority-review.mjs "$origin" gsc > "$output/gsc.json"
timeout 240s node scripts/night-guarded-64-growth-review.mjs "$origin" > "$output/growth.json"
timeout 180s node scripts/night-guarded-evening-review.mjs "$origin" > "$output/evening.json"
INNER
# Preserve only needed executable paths and HOME for the installed browser.
# Avoid inheriting GitHub and deployment credentials in the reviewer.
chmod 700 "$runner"
sudo unshare --net -- bash -c 'set -eu; ip link set lo up; ip -brief link; exec runuser -u "$1" -- env -i PATH="$2" HOME="$3" CI=true WRANGLER_SEND_METRICS=false bash "$4" "$5" "$6" "$7"' _ "$(id -un)" "$PATH" "$HOME" "$runner" "$candidate" "$output" "$tools"
