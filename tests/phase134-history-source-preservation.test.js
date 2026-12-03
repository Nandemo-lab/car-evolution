import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase134HistorySupplements } from '../src/data/phase134-history-supplements.js'

const script = new URL('../scripts/render-history-guides.mjs', import.meta.url).pathname

test('published Solio, Spacia and Tanto decisions survive clean targeted history rendering', async () => {
  assert.deepEqual(Object.keys(phase134HistorySupplements), [
    'solio-ma34s-vs-ma15s-door', 'spacia-mk32s-vs-mk53s-exterior', 'tanto-l350s-vs-l375s-exterior'
  ])
  const folder = await mkdtemp(join(tmpdir(), 'carvista-small-history-'))
  const run = (slug, ...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    for (const [slug, supplement] of Object.entries(phase134HistorySupplements)) {
      const sections = supplement.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
      assert.equal(sections.length, slug.startsWith('solio-') ? 2 : 1)
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      assert.equal(run(slug).status, 0)
      const first = await readFile(join(folder, `${slug}.html`), 'utf8')
      assert.equal(first, published)
      for (const section of sections) assert.equal(first.split(section).length - 1, 1, slug)
      const check = run(slug, '--check')
      assert.equal(check.status, 0, check.stderr)
      assert.equal(run(slug).status, 0)
      assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
