import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase129MitsubishiSeatSupplements } from '../src/data/phase129-mitsubishi-seat-supplements.js'

test('Delica seat and powertrain judgments survive clean targeted rendering', async () => {
  const powertrain = JSON.parse(await readFile(new URL('../src/data/powertrain-addenda.json', import.meta.url), 'utf8'))
  const entries = [
    ['generate-seat-drive-decisions.mjs', 'delica-d5-2024-p-8-urban-gear-7-seat', phase129MitsubishiSeatSupplements['delica-d5-2024-p-8-urban-gear-7-seat']],
    ['render-powertrain-guides.mjs', 'delica-mini-2023-g-vs-t-turbo', powertrain['delica-mini-2023-g-vs-t-turbo'].afterSources]
  ]
  assert.equal(entries[1][2].match(/<section\b/g)?.length, 2)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-delica-source-'))
  try {
    for (const [script, slug, evidence] of entries) {
      const renderer = new URL(`../scripts/${script}`, import.meta.url).pathname
      const run = (...args) => spawnSync(process.execPath, [renderer, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
        encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
      })
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      for (const section of evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []) {
        assert.equal(published.split(section).length - 1, 1, `${slug}: published`)
      }
      const render = run()
      assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
      const first = await readFile(join(folder, `${slug}.html`), 'utf8')
      for (const section of evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []) {
        assert.equal(first.split(section).length - 1, 1, `${slug}: clean render`)
      }
      const check = run('--check')
      assert.equal(check.status, 0, `${slug}: ${check.stderr}`)
      assert.equal(run().status, 0, slug)
      assert.equal(await readFile(join(folder, `${slug}.html`), 'utf8'), first, slug)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
