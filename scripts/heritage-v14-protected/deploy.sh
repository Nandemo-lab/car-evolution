#!/usr/bin/env bash
# Invoked exclusively by the protected deploy job after OWNER review and exact same-run proof verification.
set -euo pipefail
CHECK="$(realpath "$1")"; OUT="$(realpath "$2")"; WRANGLER="$(realpath "$3")"; EVIDENCE="$(realpath "$4")"; mkdir -p "$EVIDENCE"
WORKER=9b06fcfb-3f79-4880-bef2-586826cdb11c
MESSAGE="CarVista HERITAGE v14 run ${GITHUB_RUN_ID} 391c0813"
test "$(python "$CHECK/cf-state.py" assert "$WORKER")" = "$WORKER"
# Exact live sitemap and homepage match the rebuilt previous publication immediately before write.
python - "$CHECK" "$OUT" <<'PY'
import importlib.util,pathlib,sys
check,out=map(pathlib.Path,sys.argv[1:]);s=importlib.util.spec_from_file_location('live',check/'live-check.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for p,n in [('/sitemap.xml','sitemap.xml'),('/','index.html'),('/cars/spacia.html','cars/spacia.html')]:
 status,_,data=m.http(m.CANON,p)
 data=m.observed_body(m.CANON,p,data,p!='/sitemap.xml')
 m.must(status==200 and data==(out/'baseline-stage'/n).read_bytes(),'last-minute baseline drift '+p)
PY
printf '%s\n' "$WORKER" >"$EVIDENCE/rollback-worker-version.txt"
printf '%s\n' "$MESSAGE" >"$EVIDENCE/deploy-message.txt"
# Last verified pin, no retry and no changes to DNS, Worker routes, plan or account settings.
test "$(python "$CHECK/cf-state.py" assert "$WORKER")" = "$WORKER"
printf '1\n' > "$EVIDENCE/deploy-attempted.txt"
cd "$OUT/worker"
set +e
timeout 300s "$WRANGLER" deploy --config wrangler.staged.deploy.jsonc --message "$MESSAGE" >"$OUT/deploy.log" 2>&1
status=$?
set -e
version="$(sed -n 's/.*Current Version ID: \([a-f0-9-]\{36\}\).*/\1/p' "$OUT/deploy.log" | tail -1)"
# Report only the safe version ID and status; avoid exporting raw credential-adjacent logs.
if [[ "$version" =~ ^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$ ]]; then
 printf '%s\n' "$version" > "$EVIDENCE/deployed-worker-version.txt"
fi
printf 'Wrangler deploy exit=%s version=%s\n' "$status" "$version"
test "$status" = 0 && test -f "$EVIDENCE/deployed-worker-version.txt" && test "$version" != "$WORKER"
# Allow only bounded read-only active verification after write, never another deploy.
for i in 1 2 3 4; do if python "$CHECK/cf-state.py" assert "$version"; then exit 0; fi; sleep 3; done
exit 1
