import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase119HondaGuideSupplements } from '../src/data/phase119-honda-guide-supplements.js'

const script = new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname

test('five Honda purchase guides retain all 18 published sections on clean targeted render', async () => {
  const entries = Object.entries(phase119HondaGuideSupplements)
  assert.equal(entries.length, 5)
  assert.equal(entries.reduce((sum, [, html]) => sum + (html.match(/<section\b/g) || []).length, 0), 18)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-honda-preserve-'))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], {
    cwd: folder, encoding: 'utf8', timeout: 20000,
    env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    for (const [slug, evidence] of entries) {
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      const sections = evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
      for (const section of sections) assert.equal(published.split(section).length - 1, 1, `${slug}: published section`)
      assert.equal(run(`--slug=${slug}`).status, 0, slug)
      const first = await readFile(join(folder, `${slug}.html`), 'utf8')
      for (const section of sections) assert.equal(first.split(section).length - 1, 1, `${slug}: clean render section`)
      assert.equal(run(`--slug=${slug}`, '--check').status, 0, slug)
      assert.equal(run(`--slug=${slug}`).status, 0, slug)
      assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first, slug)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
