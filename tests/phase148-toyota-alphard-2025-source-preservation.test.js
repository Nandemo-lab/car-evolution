import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'alphard-40-z-vs-executive-lounge'

test('2025 HEV FF seven-seat Alphard decision remains distinct from 2023 launch comparison', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionNote?.title, '2025年のHEV同士に固定して後席の価値を比べる')
  assert.equal((html.match(/<h2>2025年のHEV同士に固定して後席の価値を比べる<\/h2>/g) || []).length, 1)
  for (const phrase of ['2025年1月', 'Z・FF・7人', 'Executive Lounge・FF・7人', '4995×1850×1935mm', '5.9m', '2160kg', '2230kg', '17.7km/L', '17.5km/L', 'WLTCは試験値', '別の駆動方式や2023年型へ数値を転用しません']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
