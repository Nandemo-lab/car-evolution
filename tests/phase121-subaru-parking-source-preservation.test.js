import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase121ParkingSeatSupplements } from '../src/data/phase121-parking-seat-supplements.js'

const script = new URL('../scripts/render-phase19-parking-seat-guides.mjs', import.meta.url).pathname
const slug = 'forester-sj-2012-2015-height-1700-garage'

test('Forester garage purchase judgment survives clean targeted parking render', async () => {
  const section = phase121ParkingSeatSupplements[slug]
  assert.equal(Object.keys(phase121ParkingSeatSupplements).length, 1)
  assert.match(section, /1,695mm.*1,715mm/)
  const original = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(original.split(section).length - 1, 1)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-parking-source-'))
  const run = (...args) => spawnSync(process.execPath, [script, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
  })
  try {
    const first = run()
    assert.equal(first.status, 0, first.stderr)
    const rendered = await readFile(join(folder, `${slug}.html`), 'utf8')
    assert.equal(rendered, original)
    assert.equal(rendered.split(section).length - 1, 1)
    const check = run('--check')
    assert.equal(check.status, 0, check.stderr)
    assert.equal(run().status, 0)
    assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), rendered)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
