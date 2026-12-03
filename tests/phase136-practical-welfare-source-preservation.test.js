import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase136PracticalWelfareSupplements } from '../src/data/phase136-practical-welfare-supplements.js'

const script = new URL('../scripts/generate-practical-guides.mjs', import.meta.url).pathname

test('wheelchair loading and parking transfer decision survives clean targeted practical rendering', async () => {
  const slug = 'folded-wheelchair-cargo-family'
  const section = phase136PracticalWelfareSupplements[slug]
  assert.deepEqual(Object.keys(phase136PracticalWelfareSupplements), [slug])
  assert.match(section, /乗降側と荷室側の余地を別々に測ります/)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  const dir = await mkdtemp(join(tmpdir(), 'carvista-practical-welfare-'))
  const run = (...args) => spawnSync(process.execPath, [script, '--slug', slug, `--output-dir=${dir}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    const firstRun = run()
    assert.equal(firstRun.status, 0, firstRun.stderr)
    const first = await readFile(join(dir, `${slug}.html`), 'utf8')
    assert.equal(first, published)
    assert.equal(first.split(section).length - 1, 1)
    const check = run('--check')
    assert.equal(check.status, 0, check.stderr)
    assert.equal(run().status, 0)
    assert.equal(await readFile(join(dir, `${slug}.html`), 'utf8'), first)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
