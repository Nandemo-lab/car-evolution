import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase137BuyerDecisionSupplements } from '../src/data/phase137-buyer-decision-supplements.js'

const script = new URL('../scripts/generate-phase30-buyer-guides.mjs', import.meta.url).pathname

test('eight published grade choice tables survive clean targeted regeneration once', async () => {
  assert.equal(Object.keys(phase137BuyerDecisionSupplements).length, 8)
  const dir = await mkdtemp(join(tmpdir(), 'carvista-buyer-tables-'))
  const run = (slug, ...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${dir}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    for (const [slug, section] of Object.entries(phase137BuyerDecisionSupplements)) {
      assert.match(section, /<table/)
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      const firstRun = run(slug)
      assert.equal(firstRun.status, 0, firstRun.stderr)
      const first = await readFile(join(dir, `${slug}.html`), 'utf8')
      assert.equal(first, published, slug)
      assert.equal(first.split(section).length - 1, 1, slug)
      const check = run(slug, '--check')
      assert.equal(check.status, 0, check.stderr)
      assert.equal(run(slug).status, 0)
      assert.equal(await readFile(join(dir, `${slug}.html`), 'utf8'), first)
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
