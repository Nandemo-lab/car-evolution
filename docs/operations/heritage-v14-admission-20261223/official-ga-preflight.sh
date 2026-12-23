#!/usr/bin/env bash
# NOT a dispatch or publication workflow. Run once in an approved, free official
# runner after fresh budget verification. No deployment credentials or commands.
set -euo pipefail
if [[ $# != 7 ]]; then echo 'usage: source-checkout evidence-checkout baseline-checkout production-receipt.zip output-directory wrangler-binary chromium-binary' >&2; exit 2; fi
DIR="$(cd "$(dirname "$0")" && pwd)"
SRC="$(realpath "$1")"; EVIDENCE_CHECKOUT="$(realpath "$2")"; BASE="$(realpath "$3")"; RECEIPT="$(realpath "$4")"
mkdir -p "$5"; OUT="$(realpath "$5")"; WRANGLER="$(realpath "$6")"; CHROME="$(realpath "$7")"
SOURCE=391c0813e8c10af75e7298bd25c0e338e11e6a04
EVIDENCE=e89ba473473bd4c28d515dc19f3c4d481d8398e2
BASE_SHA=c8c691e7fc47df0e4b6baa8b8884818553fa29d0
test "$(git -C "$BASE" rev-parse HEAD)" = "$BASE_SHA"
test -z "$(git -C "$BASE" status --porcelain --untracked-files=no)"
test "$(git -C "$SRC" rev-parse HEAD)" = "$SOURCE"
test "$(git -C "$EVIDENCE_CHECKOUT" rev-parse HEAD)" = "$EVIDENCE"
test -z "$(git -C "$SRC" status --porcelain --untracked-files=no)"
EVD="$EVIDENCE_CHECKOUT/docs/operations/heritage-director-20261223"
test "$(sha256sum "$RECEIPT" | cut -d' ' -f1)" = 98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a
# Do not silently rebuild against an altered live inventory. The production
# release phase must separately confirm fresh live sitemap and active Worker.
unzip -p "$RECEIPT" staged-sitemap.xml > "$OUT/production-sitemap.xml"
export WRANGLER_SEND_METRICS=false CI=true
unset CLOUDFLARE_API_TOKEN CF_API_TOKEN CLOUDFLARE_ACCOUNT_ID CF_ACCOUNT_ID
cd "$SRC"
npm ci --no-audit --no-fund
env -u VITE_GA_MEASUREMENT_ID ./node_modules/.bin/vite build --outDir preview-dist >"$OUT/preview-build.log" 2>&1
node scripts/staged-release-candidate.mjs repair "$OUT/production-sitemap.xml" preview-dist/sitemap.xml preview-dist "$OUT/preview-stage" "$SOURCE" docs/operations/production-baseline.json
npm run build:cloudflare >"$OUT/build.log" 2>&1
node scripts/staged-release-candidate.mjs repair "$OUT/production-sitemap.xml" dist/sitemap.xml dist "$OUT/ga-stage" "$SOURCE" docs/operations/production-baseline.json
cd "$BASE"
npm ci --no-audit --no-fund
npm run build:cloudflare >"$OUT/baseline-build.log" 2>&1
node scripts/staged-release-candidate.mjs repair "$OUT/production-sitemap.xml" dist/sitemap.xml dist "$OUT/baseline-stage" "$BASE_SHA" docs/operations/production-baseline.json
# Always retain inventory evidence BEFORE applying the strict gate.
python - "$DIR" "$OUT" <<'PYCODE'
import gzip,importlib.util,json,pathlib,sys
out=pathlib.Path(sys.argv[2])
spec=importlib.util.spec_from_file_location('gate',pathlib.Path(sys.argv[1])/'ga-admission.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
summ={}
for name in ['preview-stage','ga-stage','baseline-stage']:
 rows=g.inv_rows(out/name); files,size,digest=g.g.inventory(out/name)
 with gzip.open(out/(name+'-inventory.json.gz'),'wt') as f:json.dump(rows,f,separators=(',',':'))
 summ[name]={'files':len(files),'bytes':size,'digest':digest,'legacyDigest':g.legacy_digest(rows)}
(out/'diagnostics.json').write_text(json.dumps(summ,indent=2))
print(json.dumps(summ))
PYCODE
ARGS=(--preview "$OUT/preview-stage" --ga-stage "$OUT/ga-stage" --baseline "$OUT/baseline-stage" --source "$SRC" --evidence "$EVD" --receipt "$RECEIPT" --old-runtime "$DIR/worker-results")
python "$DIR/ga-admission.py" "${ARGS[@]}" --output "$OUT/static.json"
# Remove the internal manifest from the served root (but keep the audit copy).
mkdir "$OUT/worker"
cp -al "$OUT/ga-stage" "$OUT/worker/release-staged"
rm "$OUT/worker/release-staged/phase-n-release-manifest.json"
cp "$SRC/wrangler.staged.deploy.jsonc" "$OUT/worker/wrangler.staged.deploy.jsonc"
cd "$OUT/worker"
"$WRANGLER" --version | grep -F '4.169.0'
"$WRANGLER" dev --local --ip 127.0.0.1 --port 4183 --inspector-port 9233 --config wrangler.staged.deploy.jsonc >"$OUT/worker.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 50); do
 if curl --noproxy '*' --fail --silent --max-time 2 http://127.0.0.1:4183/sitemap.xml > "$OUT/runtime-sitemap.xml"; then break; fi
 kill -0 "$pid"; sleep 1
done
cmp "$OUT/production-sitemap.xml" "$OUT/runtime-sitemap.xml"
mkdir -p "$OUT/runtime"
test "$(curl --noproxy '*' --silent --max-time 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:4183/phase-n-release-manifest.json)" = 404
python - "$OUT/runtime/worker-clean-manifest.json" <<'PYCODE'
import hashlib,json,pathlib,sys,urllib.error,urllib.request
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def get(p):
 try:r=op.open('http://127.0.0.1:4183'+p,timeout=10)
 except urllib.error.HTTPError as e:r=e
 with r:return r.status,hashlib.sha256(r.read()).hexdigest()
a,b,c=map(get,['/','/phase-n-release-manifest.json','/sitemap.xml'])
result={'home_http':a[0],'home_sha256':a[1],'internal_manifest_http':b[0],'internal_manifest_sha256':b[1],'sitemap_http':c[0],'sitemap_sha256':c[1],'pass':a[0]==c[0]==200 and b[0]==404}
pathlib.Path(sys.argv[1]).write_text(json.dumps(result,indent=2))
if not result['pass']:raise SystemExit(1)
PYCODE
python "$DIR/worker-probe.py" "$OUT/ga-stage" "$EVD" "$SRC" "$OUT/runtime" --port 4183 --chromium "$CHROME"
python "$DIR/ga-browser-check.py" "$OUT/ga-stage" "$SRC" "$OUT/runtime/ga-host-proof.json" --chromium "$CHROME"
python "$DIR/ga-admission.py" "${ARGS[@]}" --runtime "$OUT/runtime" --output "$OUT/admission.json"
