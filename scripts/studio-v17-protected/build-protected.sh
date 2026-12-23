#!/usr/bin/env bash
# No production credentials; reproducible source builds and exact inventory pin.
set -euo pipefail
SRC="$(realpath "$1")"; BASE="$(realpath "$2")"; OPS="$(realpath "$3")"; mkdir -p "$4"; OUT="$(realpath "$4")"; CHECK="$(realpath "$5")"; OFFICIAL="$(realpath "$6")"
SOURCE=de64090f01a3f55bc449d6ba1bad2280bf117dc6
BASE_SHA=391c0813e8c10af75e7298bd25c0e338e11e6a04
test "$(git -C "$SRC" rev-parse HEAD)" = "$SOURCE"
test "$(git -C "$BASE" rev-parse HEAD)" = "$BASE_SHA"
test -z "$(git -C "$SRC" status --porcelain --untracked-files=no)"
test -z "$(git -C "$BASE" status --porcelain --untracked-files=no)"
test -z "${CLOUDFLARE_API_TOKEN:-}${CF_API_TOKEN:-}${CLOUDFLARE_ACCOUNT_ID:-}${CF_ACCOUNT_ID:-}"
RECEIPT="$OPS/production-17366324475.zip"
test "$(sha256sum "$RECEIPT" | cut -d' ' -f1)" = 98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a
unzip -p "$RECEIPT" staged-sitemap.xml >"$OUT/sitemap.xml"
export CI=true WRANGLER_SEND_METRICS=false
(cd "$SRC"; npm ci --no-audit --no-fund; VITE_GA_MEASUREMENT_ID=G-0KJP4GT8H8 ./node_modules/.bin/vite build >"$OUT/candidate-build.log" 2>&1; node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" dist/sitemap.xml dist "$OUT/candidate-stage" "$SOURCE" docs/operations/production-baseline.json)
(cd "$BASE"; npm ci --no-audit --no-fund; VITE_GA_MEASUREMENT_ID=G-0KJP4GT8H8 ./node_modules/.bin/vite build >"$OUT/baseline-build.log" 2>&1; node scripts/staged-release-candidate.mjs repair "$OUT/sitemap.xml" dist/sitemap.xml dist "$OUT/baseline-stage" "$BASE_SHA" docs/operations/production-baseline.json)
node "$SRC/scripts/verify-vehicle-hero-package.mjs" "$OUT/baseline-stage" "$OUT/candidate-stage" "$OUT/static.json"
python - "$CHECK" "$OUT" "$SRC" "$OFFICIAL" <<'PY'
import importlib.util,json,pathlib,sys,gzip
check,out,src,official=map(pathlib.Path,sys.argv[1:]);s=importlib.util.spec_from_file_location('live',check/'live-check.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for mode,digest,n in [('candidate','4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775',1638),('baseline','bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27',1596)]:
 stage=out/(mode+'-stage');inv=m.inventory(stage)
 m.must(len(inv)==n and m.payload_hash(inv)==digest,'fixed build payload mismatch '+mode)
 if mode=='candidate':
  m.must(m.load_inventory(official/'candidate-stage-inventory.json.gz','candidate')==inv,'official inventory mismatch')
 manifest=json.loads((stage/'phase-n-release-manifest.json').read_text())
 m.must(manifest['candidateSha']==(m.SOURCE if mode=='candidate' else m.BASE),'manifest source')
 m.must(manifest['publicationPerformed'] is False and manifest['indexingPerformed'] is False and manifest['approvalState']=='OWNER_APPROVAL_REQUIRED','manifest state')
 m.must((stage/'sitemap.xml').read_bytes()==(out/'sitemap.xml').read_bytes(),'sitemap changed')
 (out/(mode+'-stage-inventory.json.gz')).write_bytes(gzip.compress(json.dumps([[f,*inv[f]] for f in sorted(inv)],separators=(',',':')).encode(),mtime=0))
 print(mode,digest,n)
m.must(m.sha((src/'wrangler.staged.deploy.jsonc').read_bytes())=='0a26279f1dc04e5d7235543b6f05a3ab3414e12ce0992da2576537afe93b86c3','Worker configuration hash drift')
PY
mkdir "$OUT/worker"
cp -al "$OUT/candidate-stage" "$OUT/worker/release-staged"
rm "$OUT/worker/release-staged/phase-n-release-manifest.json"
cp "$SRC/wrangler.staged.deploy.jsonc" "$OUT/worker/wrangler.staged.deploy.jsonc"
