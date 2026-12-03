import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const script = new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname
const slug = 'freed-2025-crosstar-slope-gas-ehev-camera-option-timing'

test('targeted render and read-only check leave other guide HTML untouched; default still renders all', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'carvista-guide-target-'))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: folder, encoding: 'utf8', timeout: 20000,
    env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' } })
  try {
    const target = join(folder, `${slug}.html`)
    assert.notEqual(run('--slug=').status, 0)
    assert.deepEqual(await readdir(folder), [])
    assert.equal(run(`--slug=${slug}`).status, 0)
    assert.deepEqual(await readdir(folder), [`${slug}.html`])
    const original = await readFile(target, 'utf8')
    assert.equal(run(`--slug=${slug}`, '--check').status, 0)
    assert.equal(await readFile(target, 'utf8'), original)
    await writeFile(target, `${original}\n<!-- drift -->`)
    const drift = run(`--slug=${slug}`, '--check')
    assert.notEqual(drift.status, 0)
    assert.match(drift.stderr, /Generated guide differs from published HTML/)
    assert.match(await readFile(target, 'utf8'), /drift/)
    assert.equal(run(`--slug=${slug}`).status, 0)
    assert.equal(await readFile(target, 'utf8'), original)
    const all = run()
    assert.equal(all.status, 0, all.stderr)
    assert.match(all.stdout, new RegExp(`Rendered ${gradeDecisionGuides.length} grade decision guides`))
    assert.equal((await readdir(folder)).filter(file => file.endsWith('.html')).length, gradeDecisionGuides.length)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
