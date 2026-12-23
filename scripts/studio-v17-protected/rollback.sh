#!/usr/bin/env bash
# One compensating rollback, only to the captured previous Worker and only when the active version belongs to this run.
set -euo pipefail
CHECK="$(realpath "$1")"; OUT="$(realpath "$2")"; WRANGLER="$(realpath "$3")"; EVIDENCE="$(realpath "$4")"
if ! test -f "$EVIDENCE/deploy-attempted.txt"; then echo 'No deployment attempted; no rollback needed'; exit 0; fi
WORKER="$(cat "$EVIDENCE/rollback-worker-version.txt")"; test "$WORKER" = 97fe08a2-6148-4bf7-ab95-2ea40a392e0a
ACTIVE="$(python "$CHECK/cf-state.py" active)"
if [[ "$ACTIVE" == "$WORKER" ]]; then printf 'ALREADY_PREVIOUS\n' >"$EVIDENCE/rollback-status.txt"; exit 0; fi
if test -f "$EVIDENCE/deployed-worker-version.txt" && [[ "$ACTIVE" == "$(cat "$EVIDENCE/deployed-worker-version.txt")" ]]; then
  echo 'Active version matches recorded deployment'
else
  # If Wrangler failed before returning a version, require distinct run-message attribution.
  test "$ACTIVE" = "$(python "$CHECK/cf-state.py" attributed "$(cat "$EVIDENCE/deploy-message.txt")")"
fi
test "$ACTIVE" = "$(python "$CHECK/cf-state.py" active)"
cd "$OUT/worker"
timeout 120s "$WRANGLER" rollback "$WORKER" --config wrangler.staged.deploy.jsonc --name carvista-static --message "Restore captured CarVista Worker after Studio V17 run ${GITHUB_RUN_ID}" --yes
for i in 1 2 3 4; do if python "$CHECK/cf-state.py" assert "$WORKER"; then printf 'RESTORED\n' >"$EVIDENCE/rollback-status.txt"; exit 0; fi; sleep 3; done
exit 1
