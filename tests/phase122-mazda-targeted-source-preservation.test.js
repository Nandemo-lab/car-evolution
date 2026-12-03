import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase122MazdaGuideSupplements } from '../src/data/phase122-mazda-guide-supplements.js'

const script = new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname

test('five CX-5 guides retain eight published judgment sections on clean targeted render', async () => {
  const entries = Object.entries(phase122MazdaGuideSupplements)
  assert.equal(entries.length, 5)
  assert.equal(entries.reduce((count, [, html]) => count + (html.match(/<section\b/g) || []).length, 0), 8)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-mazda-preserve-'))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], {
    cwd: folder, encoding: 'utf8', timeout: 20000,
    env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    for (const [slug, evidence] of entries) {
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      const sections = evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
      for (const section of sections) assert.equal(published.split(section).length - 1, 1, `${slug}: published`)
      const render = run(`--slug=${slug}`)
      assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
      const first = await readFile(join(folder, `${slug}.html`), 'utf8')
      for (const section of sections) assert.equal(first.split(section).length - 1, 1, `${slug}: clean render`)
      const check = run(`--slug=${slug}`, '--check')
      assert.equal(check.status, 0, `${slug}: ${check.stderr}`)
      assert.equal(run(`--slug=${slug}`).status, 0, slug)
      assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first, slug)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
