import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase133HondaHistorySupplements } from '../src/data/phase133-honda-history-supplements.js'

const script = new URL('../scripts/render-history-guides.mjs', import.meta.url).pathname
const slug = 'none-jg1-vs-jg3-exterior'

test('N-ONE generation-height judgment survives clean targeted history rendering', async () => {
  const section = phase133HondaHistorySupplements[slug]
  assert.equal(Object.keys(phase133HondaHistorySupplements).length, 1)
  assert.match(section, /初代の低全高車を2代目と取り違えない/)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(published.split(section).length - 1, 1)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-none-history-'))
  const run = (...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    const render = run()
    assert.equal(render.status, 0, render.stderr)
    const first = await readFile(join(folder, `${slug}.html`), 'utf8')
    assert.equal(first, published)
    assert.equal(first.split(section).length - 1, 1)
    const check = run('--check')
    assert.equal(check.status, 0, check.stderr)
    assert.equal(run().status, 0)
    assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
