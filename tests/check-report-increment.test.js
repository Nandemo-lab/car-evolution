import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'

const script = new URL('../scripts/check-report-increment.mjs', import.meta.url).pathname

test('report guard rejects reused HEAD and report-only changes, and checks ancestry', () => {
  const dir = mkdtempSync(join(tmpdir(), 'carvista-report-'))
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
  const check = (base, expected, ...flags) => spawnSync(process.execPath,
    [script, base, expected, ...flags], { cwd: dir, encoding: 'utf8' })
  try {
    git('init', '-q', '-b', 'main')
    git('config', 'user.name', 'Test')
    git('config', 'user.email', 'test@example.invalid')
    writeFileSync(join(dir, 'index.html'), '<main>Initial</main>\n')
    git('add', 'index.html'); git('commit', '-qm', 'initial')
    const baseline = git('rev-parse', 'HEAD')
    const unchanged = check(baseline, baseline)
    assert.equal(unchanged.status, 0)
    assert.equal(JSON.parse(unchanged.stdout).changedSourceFiles, 0)
    assert.match(check(baseline, baseline, '--positive').stderr, /positive increment refused/)

    writeFileSync(join(dir, 'README.md'), 'Report only\n')
    git('add', 'README.md'); git('commit', '-qm', 'report')
    const reportHead = git('rev-parse', 'HEAD')
    assert.match(check(baseline, reportHead, '--positive').stderr, /positive increment refused/)

    mkdirSync(join(dir, 'src'))
    writeFileSync(join(dir, 'src', 'purchase.js'), 'export const amount = 1\n')
    git('add', 'src/purchase.js'); git('commit', '-qm', 'function')
    const head = git('rev-parse', 'HEAD')
    const positive = check(baseline, head, '--positive')
    assert.equal(positive.status, 0)
    assert.deepEqual(JSON.parse(positive.stdout).sourceFiles, ['src/purchase.js'])
    assert.match(check(baseline, reportHead, '--positive').stderr, /HEAD changed/)
    git('checkout', '-q', reportHead)
    assert.match(check(head, reportHead).stderr, /not an ancestor/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
