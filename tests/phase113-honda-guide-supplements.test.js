import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { phase113HondaGuideSupplements } from '../src/data/phase113-honda-guide-supplements.js'

const hondaSlugs = [
  'stepwgn-rp3-2020-modulox-seven-eight-seat-used',
  'freed-2026-air-ex-five-vs-crosstar',
  'freed-gte-2024-vs-2025-camera-option-expansion',
  'nbox-jf3-2017-g-ex-na-vs-turbo-ff-used',
  'vezel-ru-2013-hybrid-x-vs-gas-x-ff-dct',
  'vezel-ru-2019-touring-turbo-vs-hybrid-rs',
]
const script = new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname

test('six Honda evidence sections and onward links survive clean and repeated guide rendering', async () => {
  assert.deepEqual(Object.keys(phase113HondaGuideSupplements), hondaSlugs)
  assert.match(phase113HondaGuideSupplements[hondaSlugs[0]], /ガソリンRP3ベンチ装着.*8人・1,825mm.*e:HEV RP5.*7人・1,840mm.*持ち込み検査の設計参考値.*入庫の許可を示しません/)
  assert.match(phase113HondaGuideSupplements[hondaSlugs[2]], /2025年CROSSTARの5人／6人.*3,327,500円.*3,371,500円.*44,000円/)
  const folder = await mkdtemp(join(tmpdir(), 'carvista-honda-render-'))
  try {
    const render = () => {
      for (const slug of hondaSlugs) {
        const result = spawnSync(process.execPath, [script, `--slug=${slug}`], { cwd: folder, encoding: 'utf8', timeout: 20000,
          env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' } })
        assert.equal(result.status, 0, `${slug}: ${result.stderr}`)
      }
    }
    render()
    const first = await Promise.all(hondaSlugs.map(slug => readFile(join(folder, `${slug}.html`), 'utf8')))
    for (const [index, slug] of hondaSlugs.entries()) {
      assert.equal(first[index].split(phase113HondaGuideSupplements[slug]).length - 1, 1, slug)
      if (index === 0) assert.equal(first[index].split('data-phase113-honda-modulox').length - 1, 1)
    }
    render()
    const second = await Promise.all(hondaSlugs.map(slug => readFile(join(folder, `${slug}.html`), 'utf8')))
    assert.deepEqual(second, first)
    for (const [index, slug] of hondaSlugs.entries()) {
      const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
      assert.ok(published.includes(phase113HondaGuideSupplements[slug]), slug)
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
