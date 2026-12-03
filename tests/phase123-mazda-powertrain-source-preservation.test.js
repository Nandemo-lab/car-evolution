import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const script = new URL('../scripts/render-powertrain-guides.mjs', import.meta.url).pathname
const slug = 'cx5-kf-gas-vs-diesel-2020'

test('CX-5 powertrain retains three published year and cost judgments on clean targeted render', async () => {
  const addenda = JSON.parse(readFileSync(new URL('../src/data/powertrain-addenda.json', import.meta.url), 'utf8'))
  const sections = addenda[slug].afterSources.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
  assert.equal(sections.length, 3)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  const folder = await mkdtemp(join(tmpdir(), 'carvista-mazda-powertrain-'))
  const run = (...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    for (const section of sections) assert.equal(published.split(section).length - 1, 1, 'published section')
    const render = run()
    assert.equal(render.status, 0, render.stderr)
    const first = await readFile(join(folder, `${slug}.html`), 'utf8')
    for (const section of sections) assert.equal(first.split(section).length - 1, 1, 'clean render section')
    const check = run('--check')
    assert.equal(check.status, 0, check.stderr)
    assert.equal(run().status, 0)
    assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
