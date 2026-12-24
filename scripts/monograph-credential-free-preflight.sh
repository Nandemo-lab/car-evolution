#!/usr/bin/env bash
# Run on a private worker with the independently retained exact payloads and preview.
# Never invokes deploy, remote, preview routes or production credentials.
set -euo pipefail
if [ "$#" -ne 7 ]; then echo "usage: $0 C COMPOSED STANDALONE_STAGE APPROVED_SITE_DIST WRANGLER CHROMIUM FRESH_OUTPUT" >&2; exit 2; fi
C=$(realpath "$1"); COMPOSED=$(realpath "$2"); STAGE=$(realpath "$3"); REF=$(realpath "$4"); WRANGLER=$(realpath "$5"); CHROMIUM=$(realpath "$6"); OUT=$(realpath -m "$7")
ROOT=$(cd "$(dirname "$0")/.." && pwd)
test ! -e "$OUT"; mkdir -p "$OUT"
# Guard all inputs before starting even a local worker. Missing art is intentionally HOLD.
: > "$OUT/empty.ndjson"
contract(){ python "$ROOT/scripts/verify-monograph-release-contract.py" --baseline "$C" --bridge "$COMPOSED/bridge" --final "$COMPOSED/final" --preview "$REF" --floor "$ROOT/docs/operations/studio-catalogue-release-floor.json" --config "$ROOT/wrangler.deploy.jsonc" --config-sha 5671b9f62634754f9ed74a321fb87bc5cc1fb337c7bbc2ae9196b25b3d0ffcc3 --art "$1" --output "$OUT/contract.json"; }
set +e; contract "$OUT/empty.ndjson"; rc=$?; set -e; test "$rc" -eq 2
export WRANGLER_SEND_METRICS=false
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY CLOUDFLARE_EMAIL CF_API_TOKEN CF_API_KEY
test "$("$WRANGLER" --version 2>/dev/null | tail -1 | tr -d '[:space:]')" = 4.177.0
pid=''
cleanup(){ if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi; }
trap cleanup EXIT
for mode in bridge final; do
 port=19121; if [ "$mode" = final ]; then port=19123; fi
 python - "$COMPOSED/$mode" "$OUT/$mode.json" <<'PY'
import sys,json
from pathlib import Path
Path(sys.argv[2]).write_text(json.dumps({'name':'carvista-monograph-local-preflight','compatibility_date':'2026-11-04','workers_dev':False,'preview_urls':False,'assets':{'directory':sys.argv[1],'html_handling':'none','not_found_handling':'404-page'}}))
PY
 "$WRANGLER" dev --config "$OUT/$mode.json" --local --ip 127.0.0.1 --port "$port" --inspector-port "$((port+1))" --log-level warn > "$OUT/$mode.log" 2>&1 & pid=$!
 for i in $(seq 1 45); do if curl --noproxy '*' -fsS --max-time 2 "http://127.0.0.1:$port/" -o /dev/null; then break; fi; sleep 1; done
 curl --noproxy '*' -fsS --max-time 3 "http://127.0.0.1:$port/" -o /dev/null
 python "$ROOT/scripts/verify-monograph-wrangler-http.py" "$mode" "http://127.0.0.1:$port" "$COMPOSED" "$STAGE" "$OUT/$mode-http.json"
 if [ "$mode" = final ]; then
  python "$ROOT/scripts/verify-monograph-new-render-floor.py" --stage "$COMPOSED/final" --preview "$REF" --floor "$ROOT/docs/operations/studio-catalogue-release-floor.json" --origin "http://127.0.0.1:$port" --output "$OUT/art" --chromium "$CHROMIUM" --workers 1
 fi
 cleanup; pid=''
done
contract "$OUT/art/rows.ndjson"
python "$ROOT/scripts/rehearse-monograph-local-recovery.py" --baseline "$C" --bridge "$COMPOSED/bridge" --final "$COMPOSED/final" --wrangler "$WRANGLER" --output "$OUT/recovery.json"
echo 'LOCAL PREFLIGHT COMPLETE ONLY; remote protected delivery and owner authorization remain mandatory.'
