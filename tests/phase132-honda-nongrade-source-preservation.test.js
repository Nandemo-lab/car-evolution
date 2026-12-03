import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import {
  phase132HondaSeatSupplements, phase132HondaSeatSectionOverrides,
  phase132HondaParkingSupplements, phase132HondaVisualSupplements
} from '../src/data/phase132-honda-nongrade-supplements.js'

test('Honda seating, welfare parking, powertrain and exterior judgments survive clean rendering', async () => {
  const powertrain = JSON.parse(await readFile(new URL('../src/data/powertrain-addenda.json', import.meta.url), 'utf8'))
  const powertrainSlugs = ['freed-2024-gas-vs-ehev-choice', 'nbox-jf5-na-vs-turbo-choice', 'stepwgn-2022-gas-vs-ehev-choice']
  const groups = [
    ['generate-seat-drive-decisions.mjs', phase132HondaSeatSupplements],
    ['render-phase19-parking-seat-guides.mjs', phase132HondaParkingSupplements],
    ['render-powertrain-guides.mjs', Object.fromEntries(powertrainSlugs.map(slug => [slug, powertrain[slug].afterSources]))],
    ['render-visual-change-guides.mjs', phase132HondaVisualSupplements]
  ]
  assert.deepEqual(groups.map(([, items]) => Object.keys(items).length), [3, 3, 3, 4])
  const folder = await mkdtemp(join(tmpdir(), 'carvista-honda-nongrade-'))
  try {
    for (const [script, items] of groups) {
      const renderer = new URL(`../scripts/${script}`, import.meta.url).pathname
      for (const [slug, evidence] of Object.entries(items)) {
        const run = (...args) => spawnSync(process.execPath, [renderer, `--slug=${slug}`, `--output-dir=${folder}`, ...args], {
          encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' }
        })
        const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
        const sections = evidence.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []
        for (const section of sections) assert.equal(published.split(section).length - 1, 1, `${slug}: published`)
        const render = run()
        assert.equal(render.status, 0, `${slug}: ${render.stderr}`)
        const first = await readFile(join(folder, `${slug}.html`), 'utf8')
        for (const section of sections) assert.equal(first.split(section).length - 1, 1, `${slug}: clean render`)
        if (phase132HondaSeatSectionOverrides[slug]) {
          assert.equal(first.split(phase132HondaSeatSectionOverrides[slug]).length - 1, 1)
        }
        if (['vezel-ru-2013-vs-2018-face', 'n-one-jg1-2012-vs-2017-style'].includes(slug)) {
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
