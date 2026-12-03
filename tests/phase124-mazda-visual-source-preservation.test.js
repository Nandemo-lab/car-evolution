import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase124MazdaVisualSupplements } from '../src/data/phase124-mazda-visual-supplements.js'

const script = new URL('../scripts/render-visual-change-guides.mjs', import.meta.url).pathname
const slug = 'cx5-kf-2017-vs-2021-face'

test('CX-5 exterior guide retains five judgments and removes repeated safety section', async () => {
  const evidence = phase124MazdaVisualSupplements[slug]
  assert.equal(Object.keys(phase124MazdaVisualSupplements).length, 1)
  const sections = evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
  assert.equal(sections.length, 5)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  const folder = await mkdtemp(join(tmpdir(), 'carvista-mazda-visual-'))
  const run = (...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    const firstRender = run()
    assert.equal(firstRender.status, 0, firstRender.stderr)
    const first = await readFile(join(folder, `${slug}.html`), 'utf8')
    assert.equal(first, published)
    for (const section of sections) assert.equal(first.split(section).length - 1, 1)
    assert.equal(first.split('<h2>安全装備をモデル年で確認</h2>').length - 1, 1)
    const check = run('--check')
    assert.equal(check.status, 0, check.stderr)
    assert.equal(run().status, 0)
    assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
