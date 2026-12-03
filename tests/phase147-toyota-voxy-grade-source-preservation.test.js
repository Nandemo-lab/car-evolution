import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'voxy-90-sg-vs-sz-grade'

test('2022 Voxy S-G/S-Z family equipment judgment survives targeted regeneration', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionTable?.title, '写真と見積りで同じ条件を作る')
  assert.equal((html.match(/<h2>写真と見積りで同じ条件を作る<\/h2>/g) || []).length, 1)
  for (const phrase of ['2022年90系の候補', 'S-G', 'S-Z', 'ハイブリッド・2WD・7人乗り', 'オプション装着車', '同じ動力・駆動・7人']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
