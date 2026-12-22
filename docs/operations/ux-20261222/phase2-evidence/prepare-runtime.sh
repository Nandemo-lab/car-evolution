#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
runtime=$(mktemp -d /tmp/carvista-browser.XXXXXX)
pkg="$runtime/sparticuz-chromium-158.0.1.tgz"
npm pack --ignore-scripts --pack-destination "$runtime" @sparticuz/chromium@158.0.1 --json > "$runtime/pack.json"
node - "$pkg" <<'JS'
const fs=require('node:fs'),crypto=require('node:crypto');
const want='Dke+49EVhHZTFiaNV65V7+U0WCQMvQp1cDSs14zy5lSPu5hQgkv0Z13L9JOCfTKMGImHEhN9R/BlOugLE+G5Vw==';
const got=crypto.createHash('sha512').update(fs.readFileSync(process.argv[2])).digest('base64');
if(got!==want)throw Error('Pinned tarball integrity mismatch');
console.log('Pinned tarball SHA-512 matched');
JS
tar -xOf "$pkg" package/bin/chromium.br | node -e "process.stdin.pipe(require('node:zlib').createBrotliDecompress()).pipe(process.stdout)" > "$runtime/chromium"
chmod 700 "$runtime/chromium"
"$runtime/chromium" --version | grep -Fx 'Chromium 158.0.8127.0'
printf '%s\n' "$runtime" > runtime-path.txt
echo "Verified local browser: $runtime/chromium"
