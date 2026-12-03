import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase127DaihatsuGradeSupplements, phase127DaihatsuVisualSupplements } from '../src/data/phase127-daihatsu-guide-supplements.js'

test('DAIHATSU grade and exterior guides retain 16 published sections without duplicate safety text', async () => {
  const grade = Object.entries(phase127DaihatsuGradeSupplements)
  const visual = Object.entries(phase127DaihatsuVisualSupplements)
  assert.deepEqual([grade.length, visual.length], [7, 2])
  assert.equal([...grade, ...visual].reduce((n, [, html]) => n + (html.match(/<section\b/g) || []).length, 0), 16)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-daihatsu-source-'))
  try {
    for (const [script, entries, outputFlag] of [
      ['render-grade-decision-guides.mjs', grade, false],
      ['render-visual-change-guides.mjs', visual, true]
    ]) {
      const renderer = new URL(`../scripts/${script}`, import.meta.url).pathname
      for (const [slug, evidence] of entries) {
        const run = (...args) => spawnSync(process.execPath,
          [renderer, `--slug=${slug}`, ...(outputFlag ? [`--output-dir=${folder}`] : []), ...args], {
            cwd: folder, encoding: 'utf8', timeout: 20000,
            env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
          })
        const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
        const sections = evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
        for (const section of sections) assert.equal(published.split(section).length - 1, 1, `${slug}: published`)
        const render = run()
        assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
        const first = await readFile(join(folder, `${slug}.html`), 'utf8')
        for (const section of sections) assert.equal(first.split(section).length - 1, 1, `${slug}: clean render`)
        if (slug === 'move-la150-2014-vs-2017-face') {
          assert.equal(first.split('<h2>安全装備をモデル年で確認</h2>').length - 1, 1)
          assert.equal(first, published)
        }
        const check = run('--check')
        assert.equal(check.status, 0, `${slug}: ${check.stderr}`)
        assert.equal(run().status, 0, slug)
        assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first, slug)
      }
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
