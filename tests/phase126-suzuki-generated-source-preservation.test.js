import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import {
  phase126SuzukiSeatDriveSupplements,
  phase126SuzukiParkingSupplements,
  phase126SuzukiVisualSupplements
} from '../src/data/phase126-suzuki-guide-supplements.js'

const source = new URL('../', import.meta.url)

test('SUZUKI seat, parking, visual and powertrain judgments survive clean targeted rendering', async () => {
  const powertrain = JSON.parse(await readFile(new URL('src/data/powertrain-addenda.json', source), 'utf8'))
  const groups = [
    ['scripts/generate-seat-drive-decisions.mjs', phase126SuzukiSeatDriveSupplements],
    ['scripts/render-phase19-parking-seat-guides.mjs', phase126SuzukiParkingSupplements],
    ['scripts/render-visual-change-guides.mjs', phase126SuzukiVisualSupplements],
    ['scripts/render-powertrain-guides.mjs', { 'solio-2020-mild-vs-2022-hybrid': powertrain['solio-2020-mild-vs-2022-hybrid'].afterSources }]
  ]
  assert.deepEqual(groups.map(([, items]) => Object.keys(items).length), [5, 1, 1, 1])
  const folder = await mkdtemp(join(tmpdir(), 'carvista-suzuki-generated-'))
  try {
    for (const [script, items] of groups) {
      const renderer = new URL(`../${script}`, import.meta.url).pathname
      for (const [slug, evidence] of Object.entries(items)) {
        const run = (...args) => spawnSync(process.execPath, [renderer, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
          encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
        })
        const published = await readFile(new URL(`${slug}.html`, source), 'utf8')
        assert.equal(published.split(evidence).length - 1, 1, `${slug}: published judgment`)
        const render = run()
        assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
        const first = await readFile(join(folder, `${slug}.html`), 'utf8')
        assert.equal(first.split(evidence).length - 1, 1, `${slug}: clean render judgment`)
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
