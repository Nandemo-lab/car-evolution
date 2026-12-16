import test from 'node:test'
import assert from 'node:assert/strict'
import { assessTransientEdge404 } from '../scripts/assess-transient-edge-404.mjs'

const path = '/sienta-2025-z-efour-five-vs-seven-cargo.html'
const version = '5fcb6b16-8f7a-4005-80f8-5507cb89ae70'
const digest = 'a'.repeat(64)
const audit = { errors: [`${path}: HTTP 404`, `${path}: canonical`],
  edgeFailures: [{ path, status: 404, selfCanonical: false, responseSha256: digest,
    observedAt: '2026-12-16T01:24:12Z', headers: { 'cf-ray': 'observed-IAD', 'cf-cache-status': 'MISS' } }] }
const diagnostic = { complete: true, failedPaths: [path], omittedFailedPaths: [],
  verifierErrors: audit.errors, activeWorker: { apiStatus: 200, expectedVersion: version,
    versions: [{ version_id: version, percentage: 100 }] },
  rows: [{ path, packagedSha256: digest, matchesPackagedBytes: true,
    ordinary: { status: 200, responseSha256: digest },
    noCache: { status: 200, responseSha256: digest } }] }

test('one vanished 404 may receive one bounded complete re-audit', () => {
  assert.deepEqual(assessTransientEdge404(audit, diagnostic, version), { retryablePaths: [path] })
})
test('persistent 404, wrong bytes, wrong Worker, and unrelated errors fail closed', () => {
  for (const changed of [
    { rows: [{ ...diagnostic.rows[0], ordinary: { status: 404 } }] },
    { rows: [{ ...diagnostic.rows[0], noCache: { status: 200, responseSha256: 'b'.repeat(64) } }] },
    { activeWorker: { ...diagnostic.activeWorker, versions: [{ version_id: version, percentage: 50 }] } },
  ]) assert.throws(() => assessTransientEdge404(audit, { ...diagnostic, ...changed }, version))
  assert.throws(() => assessTransientEdge404({ errors: [...audit.errors, '/other.html: HTTP 500'] }, diagnostic, version))
  assert.throws(() => assessTransientEdge404({ ...audit, edgeFailures: [] }, diagnostic, version))
})
