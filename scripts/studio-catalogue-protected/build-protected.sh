#!/usr/bin/env bash
# Credential-free deterministic composition of the same three exact packages.
set -euo pipefail
SRC="$(realpath "$1")"; BASE="$(realpath "$2")"; OPS="$(realpath "$3")"; mkdir -p "$4"; OUT="$(realpath "$4")"; REVIEW="$(realpath "$5")"; RECEIPT="$(realpath "$6")"
CHECK="$REVIEW/scripts/studio-catalogue-protected"
SOURCE=f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b
BASE_SHA=de64090f01a3f55bc449d6ba1bad2280bf117dc6
test "$(git -C "$SRC" rev-parse HEAD)" = "$SOURCE"
test "$(git -C "$BASE" rev-parse HEAD)" = "$BASE_SHA"
test "$(git -C "$RECEIPT" rev-parse HEAD)" = bd87b8c6b077d8b2eb246e45cf585752618f3dda
test -z "$(git -C "$SRC" status --porcelain --untracked-files=no)"
test -z "$(git -C "$BASE" status --porcelain --untracked-files=no)"
test -z "${CLOUDFLARE_API_TOKEN:-}${CF_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CF_ACCOUNT_ID:-}"
test "$(sha256sum "$OPS/production-17366324475.zip" | cut -d' ' -f1)" = 98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a
test "$(sha256sum "$SRC/wrangler.staged.deploy.jsonc"|cut -d' ' -f1)" = 0a26279f1dc04e5d7235543b6f05a3ab3414e12ce0992da2576537afe93b86c3
unzip -p "$OPS/production-17366324475.zip" staged-sitemap.xml > "$OUT/sitemap.xml"
PROOF="$RECEIPT/docs/operations/studio-top-evidence-f6a8"
node "$RECEIPT/scripts/check-studio-isolated-receipt.mjs" "$SRC" "$PROOF" "$SOURCE"
test "$(sha256sum "$PROOF/visual-review.json"|cut -d' ' -f1)" = 0bbfe8d6f05c40cc0d1144a409cc93a4403ca944663a74256ffb57c760f8e539
export CI=true WRANGLER_SEND_METRICS=false VITE_GA_MEASUREMENT_ID=G-0KJP4GT8H8
(cd "$SRC"; npm ci --no-audit --no-fund; ./node_modules/.bin/vite build >"$OUT/candidate-build.log" 2>&1; node --test tests/vehicle-studio-top-regression.test.js) &
P1=$!
(cd "$BASE"; npm ci --no-audit --no-fund; ./node_modules/.bin/vite build >"$OUT/baseline-build.log" 2>&1) &
P2=$!
wait "$P1"; wait "$P2"
node "$SRC/scripts/verify-studio-top-dist.mjs" "$BASE/dist" "$SRC/dist" "$OUT/dist-diff.json" "$OUT/composed"
(cd "$BASE"; node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" dist/sitemap.xml dist "$OUT/baseline-stage" "$BASE_SHA" docs/operations/production-baseline.json)
(cd "$SRC"; node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" "$OUT/composed/sitemap.xml" "$OUT/composed" "$OUT/candidate-stage" "$SOURCE" docs/operations/production-baseline.json)
node "$SRC/scripts/verify-studio-top-stage.mjs" "$OUT/baseline-stage" "$OUT/candidate-stage" "$OUT/dist-diff.json" "$OUT/stage-diff.json"
cmp "$OUT/stage-diff.json" "$PROOF/stage-diff.json"
python "$REVIEW/scripts/verify-studio-release-floor.py" "$OUT/candidate-stage" "$REVIEW/docs/operations/studio-catalogue-release-floor.json" --output "$OUT/floor.json"
python - "$CHECK" "$OUT" <<'PY2'
import importlib.util,pathlib,sys,gzip,json
check,out=map(pathlib.Path,sys.argv[1:]);s=importlib.util.spec_from_file_location('live',check/'live-check.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for mode,digest,count,source in [('baseline','4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775',1638,m.BASE),('candidate','880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659',1686,m.SOURCE)]:
 stage=out/(mode+'-stage');inv=m.inventory(stage);assert len(inv)==count and m.payload_hash(inv)==digest
 manifest=json.loads((stage/'phase-n-release-manifest.json').read_text());assert manifest['candidateSha']==source and manifest['publicationPerformed'] is False and manifest['indexingPerformed'] is False and manifest['approvalState']=='OWNER_APPROVAL_REQUIRED'
 assert (stage/'sitemap.xml').read_bytes()==(out/'sitemap.xml').read_bytes()
 (out/(mode+'-stage-inventory.json.gz')).write_bytes(gzip.compress(json.dumps([[f,*inv[f]] for f in sorted(inv)],separators=(',',':')).encode(),mtime=0))
PY2
mkdir "$OUT/worker"
cp "$SRC/wrangler.staged.deploy.jsonc" "$OUT/worker/wrangler.staged.deploy.jsonc"
python "$CHECK/asset-first.py" build "$OUT"
