#!/usr/bin/env bash
# Read-only rebuild under same official inputs. This script cannot deploy.
set -euo pipefail
SRC="$(realpath "$1")"; BASE="$(realpath "$2")"; OPS="$(realpath "$3")"; mkdir -p "$4"; OUT="$(realpath "$4")"; CHECK="$(realpath "$5")"
SOURCE=391c0813e8c10af75e7298bd25c0e338e11e6a04
BASE_SHA=c8c691e7fc47df0e4b6baa8b8884818553fa29d0
test "$(git -C "$SRC" rev-parse HEAD)" = "$SOURCE"
test "$(git -C "$BASE" rev-parse HEAD)" = "$BASE_SHA"
test -z "$(git -C "$SRC" status --porcelain --untracked-files=no)"
test -z "$(git -C "$BASE" status --porcelain --untracked-files=no)"
RECEIPT="$OPS/production-17366324475.zip"
test "$(sha256sum "$RECEIPT" | cut -d' ' -f1)" = 98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a
unzip -p "$RECEIPT" staged-sitemap.xml >"$OUT/sitemap.xml"
export CI=true WRANGLER_SEND_METRICS=false
unset CLOUDFLARE_API_TOKEN CF_API_TOKEN CLOUDFLARE_ACCOUNT_ID CF_ACCOUNT_ID
python "$CHECK/proof.py" official "$OPS/final-ga/official-isolated-evidence.zip" "$OUT"
cd "$SRC"; npm ci --no-audit --no-fund; npm run build:cloudflare >"$OUT/candidate-build.log" 2>&1
node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" dist/sitemap.xml dist "$OUT/candidate-stage" "$SOURCE" docs/operations/production-baseline.json
cd "$BASE"; npm ci --no-audit --no-fund; npm run build:cloudflare >"$OUT/baseline-build.log" 2>&1
node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" dist/sitemap.xml dist "$OUT/baseline-stage" "$BASE_SHA" docs/operations/production-baseline.json
python - "$CHECK" "$OUT" "$SRC" <<'PY'
import importlib.util,json,pathlib,sys
check,out,src=map(pathlib.Path,sys.argv[1:])
spec=importlib.util.spec_from_file_location('live',check/'live-check.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
for name,inv in [('candidate','ga'),('baseline','baseline')]:
 stage=out/(name+'-stage');want=m.load_inventory(out/(inv+'-stage-inventory.json.gz'));actual=m.inventory(stage)
 m.must(want==actual,'rebuild changed official package: '+name)
 manifest=json.loads((stage/'phase-n-release-manifest.json').read_text())
 m.must(manifest['candidateSha']==(m.SOURCE if name=='candidate' else m.BASE),'manifest source')
 m.must(manifest['publicationPerformed'] is False and manifest['indexingPerformed'] is False and manifest['approvalState']=='OWNER_APPROVAL_REQUIRED','manifest state')
 m.must((stage/'sitemap.xml').read_bytes()==(out/'sitemap.xml').read_bytes(),'sitemap changed')
 print(name,m.payload_hash(actual),len(actual))
 config=src/'wrangler.staged.deploy.jsonc'
 m.must(m.sha(config.read_bytes())=='0a26279f1dc04e5d7235543b6f05a3ab3414e12ce0992da2576537afe93b86c3','Worker configuration hash drift')
PY
mkdir "$OUT/worker"
cp -al "$OUT/candidate-stage" "$OUT/worker/release-staged"
rm "$OUT/worker/release-staged/phase-n-release-manifest.json"
cp "$SRC/wrangler.staged.deploy.jsonc" "$OUT/worker/wrangler.staged.deploy.jsonc"
