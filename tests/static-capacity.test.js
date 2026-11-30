import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, symlink, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { auditStaticCapacity, FREE_STATIC_FILE_LIMIT, STATIC_FILE_SIZE_LIMIT } from '../scripts/audit-static-capacity.mjs'

test('static release gate counts actual files and rejects oversize assets', async () => {
  assert.equal(FREE_STATIC_FILE_LIMIT, 20_000)
  assert.equal(STATIC_FILE_SIZE_LIMIT, 25 * 1024 * 1024)
  const dir = await mkdtemp(join(tmpdir(), 'carvista-assets-'))
  try {
    await writeFile(join(dir, 'index.html'), 'hi')
    await writeFile(join(dir, 'too-large.png'), '123456')
    await symlink(join(dir, 'index.html'), join(dir, 'shortcut.html'))
    const report = await auditStaticCapacity(dir, { fileLimit: 1, sizeLimit: 5 })
    assert.equal(report.count, 2)
    assert.equal(report.totalBytes, 8)
    assert.match(report.errors.join('\n'), /static asset exceeds 5 bytes/)
    assert.match(report.errors.join('\n'), /static asset count exceeds 1/)
    assert.match(report.errors.join('\n'), /symlink in release build/)
  } finally { await rm(dir, { recursive: true, force: true }) }
})
