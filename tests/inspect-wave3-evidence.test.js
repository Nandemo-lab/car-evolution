import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { inspectEvidence } from '../scripts/inspect-wave3-evidence.mjs'

test('read-only artifact summary limits HTTP fields and never exposes bodies or credentials', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'carvista-wave3-artifact-'))
  try {
    const path = '/legacy-bl-2006-20i-vs-20r-at-running-cost.html'
    await writeFile(join(dir, 'failure.json'), JSON.stringify({
      assetManifestSha256: 'a'.repeat(64),
      failures: [{ path, response: { status: 404,
        headers: { 'CF-Ray': '12345-NRT', 'cf-cache-status': 'HIT',
          'set-cookie': 'secret-cookie', authorization: 'secret-auth' },
        body: 'secret-body', responseSha256: 'b'.repeat(64) } }],
    }))
    const summary = await inspectEvidence(dir)
    assert.equal(summary.artifactId, 16111471433)
    assert.equal(summary.files.length, 1)
    assert.equal(summary.historicalHttp[0].path, path)
    assert.equal(summary.historicalHttp[0].status, 404)
    assert.equal(summary.historicalHttp[0].headers['cf-ray'], '12345-NRT')
    assert.equal(summary.historicalHttp[0].headers['cf-cache-status'], 'HIT')
    assert.equal(summary.manifestHashes[0].sha256, 'a'.repeat(64))
    assert.ok(!JSON.stringify(summary).includes('secret-'))
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
