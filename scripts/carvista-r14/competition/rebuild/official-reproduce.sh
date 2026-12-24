#!/usr/bin/env bash
# Isolated, five-route only. Requires existing locally installed node_modules,
# git object f6a8ec3 and prior journey source in the review checkout.
# No network, CI, publication, production changes, or branch checkout.
set -euo pipefail
review="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
source=f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b
test "$#" -eq 1 || { echo "Usage: $0 NEW_ABSOLUTE_WORKTREE" >&2; exit 2; }
dest="$(realpath -m "$1")"
test ! -e "$dest" || { echo "Refusing to overwrite $dest" >&2; exit 2; }
git -C "$review" cat-file -e "$source^{commit}"
test -d "$review/node_modules" || { echo "Existing node_modules required." >&2; exit 2; }
files=(choose-two-vehicles.html src/compare-your-cars.js src/purchase-candidate-search.js src/compare-workspace-vnext.css src/purchase-results-vnext.css src/buyer-planning-ui.js tests/purchase-candidate-search.test.js)
patch="$(mktemp)"
trap 'rm -f "$patch"' EXIT
git -C "$review" diff "$source" -- "${files[@]}" > "$patch"
test -s "$patch"
git -C "$review" worktree add --detach "$dest" "$source"
cd "$dest"
ln -s "$review/node_modules" node_modules
git apply --check "$patch"
git apply "$patch"
# Verified official runtime interaction correction (not an old bundle transplant).
interaction="$review/scripts/carvista-r14/competition/rebuild/official-interaction.patch"
git apply --check "$interaction"
git apply "$interaction"
mkdir -p scripts/carvista-r14/competition
for part in editorial home purchase representative; do
  cp -r "$review/scripts/carvista-r14/$part" scripts/carvista-r14/
done
cp "$review/scripts/carvista-r14/common.css" scripts/carvista-r14/
for part in b selected followup breakthrough journey; do
  cp -r "$review/scripts/carvista-r14/competition/$part" scripts/carvista-r14/competition/
done
# No analytics configuration injection for this isolated review build.
env -u VITE_GA_MEASUREMENT_ID node_modules/.bin/vite build --config scripts/carvista-r14/representative/vite-five.mjs
node --test tests/purchase-candidate-search.test.js tests/buyer-planning-eligibility.test.js tests/compare-search-phase2.test.js tests/ownership-cost.test.js tests/compare-fuel-phase3.test.js tests/vehicle-planning-state.test.js tests/compare-page-imports.test.js
python scripts/carvista-r14/representative/compose.py --followup
python scripts/carvista-r14/competition/b/apply.py .representative-preview/site-followup .representative-preview/competition-b
python scripts/carvista-r14/competition/selected/apply.py .representative-preview/competition-b .representative-preview/competition-selected
python scripts/carvista-r14/competition/followup/apply.py .representative-preview/competition-selected .representative-preview/competition-final-review
python scripts/carvista-r14/competition/breakthrough/apply.py .representative-preview/competition-final-review .representative-preview/competition-locked-review
python scripts/carvista-r14/competition/journey/apply.py .representative-preview/competition-locked-review .representative-preview/raw .representative-preview/journey-official
echo "Private input: $dest/.representative-preview/journey-official"
