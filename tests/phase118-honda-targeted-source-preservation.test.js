import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase118HondaGuideSupplements } from '../src/data/phase118-honda-guide-supplements.js'

const script = new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname

test('six Honda guide sections survive clean targeted rendering, repeat and read-only checks', async () => {
  const slugs = Object.keys(phase118HondaGuideSupplements)
  assert.equal(slugs.length, 6)
  assert.match(phase118HondaGuideSupplements['crv-rw-2018-ex-vs-masterpiece-tailgate'], /新車時本体差360,720円.*中古の差額をD円/)
  assert.match(phase118HondaGuideSupplements['none-jg1-2012-cvt-vs-jg3-2020-rs-six-mt'], /通勤で使う支援機能を条件ごとに選ぶ/)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-honda-target-'))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: folder, encoding: 'utf8', timeout: 20000,
    env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' } })
  try {
    for (const slug of slugs) {
      const original = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      assert.ok(original.includes(phase118HondaGuideSupplements[slug]), slug)
      const render = run(`--slug=${slug}`)
      assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
      const first = await readFile(join(folder, `${slug}.html`), 'utf8')
      assert.equal(first.split(phase118HondaGuideSupplements[slug]).length - 1, 1, slug)
      assert.equal(run(`--slug=${slug}`, '--check').status, 0, slug)
      assert.equal(run(`--slug=${slug}`).status, 0, slug)
      assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first, slug)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
