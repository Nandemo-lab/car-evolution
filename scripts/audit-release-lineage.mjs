import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const files = {
  wave2: 'phase-n-wave2-urls.json',
  wave3: 'phase-o-wave3-urls.json',
  original4: 'phase-p-wave4-urls.json',
  wave4: 'phase-q-wave4-refresh-urls.json',
  previous5: 'phase-q-wave5-urls.json',
  wave5: 'phase-r-wave5-1000-urls.json',
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function paths(rows, label) {
  assert(Array.isArray(rows), `${label}: missing paths`)
  const values = rows.map(row => typeof row === 'string' ? row : row?.path)
  for (const path of values) {
    assert(typeof path === 'string' && (path === '/' || /^\/[a-z0-9][a-z0-9/-]*\.html$/.test(path)),
      `${label}: noncanonical path ${path}`)
  }
  assert(new Set(values).size === values.length, `${label}: duplicate path`)
  return values
}

function same(actual, expected, label) {
  assert(actual.length === expected.length && actual.every((path, i) => path === expected[i]),
    `${label}: predecessor paths differ`)
}

function sameSet(actual, expected, label) {
  assert(actual.length === expected.length && expected.every(path => actual.includes(path)),
    `${label}: predecessor routes differ`)
}

function inspect(manifest, label, baseline, added) {
  const selected = paths(manifest.selected, `${label} selected`)
  const deferred = paths(manifest.deferred, `${label} deferred`)
  assert(manifest.baselineUrlCount === baseline.length && manifest.targetCount === added &&
    selected.length === added && manifest.candidateCount === baseline.length + added + deferred.length,
  `${label}: counts disagree`)
  const included = new Set([...baseline, ...selected])
  assert(included.size === baseline.length + added && deferred.every(path => !included.has(path)),
    `${label}: routes overlap`)
  return { selected, deferred, included }
}

// Pure data audit: never reads credentials, makes network calls or dispatches releases.
export function auditReleaseLineage(m) {
  const sha = /^[a-f0-9]{40}$/
  for (const [name, manifest] of Object.entries(m)) {
    assert(sha.test(manifest.sourceCandidateSha), `${name}: invalid source SHA`)
  }
  const w2 = paths(m.wave2.selected, 'wave2 selected')
  assert(m.wave2.targetCount === 200 && w2.length === 200, 'wave2: selection drift')
  const b3 = paths(m.wave3.baselinePaths, 'wave3 baseline')
  assert(m.wave3.wave2SourceSha === m.wave2.sourceCandidateSha && b3.length === 461 &&
    w2.every(path => b3.includes(path)), 'wave3: wave2 lineage drift')
  const w3 = inspect(m.wave3, 'wave3', b3, 200)
  const b4 = [...b3, ...w3.selected]
  const old4 = paths(m.original4.baselinePaths, 'original wave4 baseline')
  const new4 = paths(m.wave4.baselinePaths, 'refreshed wave4 baseline')
  sameSet(old4, b4, 'original wave4')
  same(new4, old4, 'refreshed wave4')
  assert(m.original4.wave2SourceSha === m.wave2.sourceCandidateSha &&
    m.original4.wave3SourceSha === m.wave3.sourceCandidateSha &&
    m.wave4.originalFourthSourceSha === m.original4.sourceCandidateSha,
  'wave4: source lineage drift')
  const old = inspect(m.original4, 'original wave4', old4, 195)
  const w4 = inspect(m.wave4, 'refreshed wave4', new4, 195)
  same(w4.selected, old.selected, 'refreshed wave4 selection')
  const b5 = [...new4, ...w4.selected]
  same(paths(m.previous5.baselinePaths, '956 baseline'), b5, '956 baseline')
  same(paths(m.wave5.baselinePaths, '1000 baseline'), b5, '1000 baseline')
  assert(m.previous5.wave4SourceSha === m.wave4.sourceCandidateSha &&
    m.wave5.previousSelectionSha === m.previous5.sourceCandidateSha,
  'wave5: source lineage drift')
  const previous = inspect(m.previous5, '956 selection', b5, 100)
  const final = inspect(m.wave5, '1000 selection', b5, 144)
  same(final.selected.slice(0, previous.selected.length), previous.selected,
    '1000 selection preserves 956 routes')
  const holds = paths(m.wave4.qualityHeldPaths, 'editorial holds')
  assert(holds.length === 5, 'editorial holds: expected five')
  for (const [label, manifest, included] of [
    ['original wave4', m.original4, old.included],
    ['956 selection', m.previous5, previous.included],
    ['1000 selection', m.wave5, final.included],
  ]) {
    same(paths(manifest.qualityHeldPaths, `${label} holds`), holds, `${label} holds`)
    assert(holds.every(path => !included.has(path) && manifest.deferred.includes(path)),
      `${label}: editorial hold released`)
  }
  assert(holds.every(path => !w4.included.has(path) && w4.deferred.includes(path)),
    'refreshed wave4: editorial hold released')
  return { stages: [461, 661, 856, 1000], sourceShas: [m.wave3, m.wave4, m.wave5].map(row => row.sourceCandidateSha),
    held: holds.length, finalDeferred: final.deferred.length }
}

export async function loadReleaseLineage(directory = new URL('../docs/operations/', import.meta.url)) {
  return Object.fromEntries(await Promise.all(Object.entries(files).map(async ([name, filename]) =>
    [name, JSON.parse(await readFile(new URL(filename, directory), 'utf8'))])))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(auditReleaseLineage(await loadReleaseLineage())))
}
