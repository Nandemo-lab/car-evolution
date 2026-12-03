import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'harrier-80-2020-g-leather-vs-z-leather'

test('2020 Harrier G/Z Leather parking and ownership comparison survives regeneration', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionTable?.title, '同じ外形で選択が変わる三条件')
  assert.equal((html.match(/<h2>同じ外形で選択が変わる三条件<\/h2>/g) || []).length, 1)
  for (const phrase of ['1855mm', '15.4km/L', '5.5m', '5.7m', '18インチ', '19インチ', 'レギュラーガソリン', '実燃費ではありません', '駐車枠の必要幅になりません']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
