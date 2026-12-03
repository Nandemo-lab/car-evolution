import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'rav4-50-2019-x-vs-gz-parking-safety'

test('2019 RAV4 X/G Z parking and fuel judgment survives targeted regeneration', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionTable?.title, '駐車支援と駆動の追加費を分ける')
  assert.equal(guide.decisionNote?.title, '同じWLTC燃費でも車庫高と旋回は違う')
  for (const phrase of ['2,835,000円', '3,348,000円', '513,000円', '17インチ', '19インチ',
    '4600×1855×1685mm', '4600×1855×1690mm', '1570kg', '1620kg', '5.5m', '5.7m',
    '15.2km/L', 'レギュラーガソリン', '全高上限1685mm', '入庫保証ではありません']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  assert.equal((html.match(/<h2>駐車支援と駆動の追加費を分ける<\/h2>/g) || []).length, 1)
  assert.equal((html.match(/<h2>同じWLTC燃費でも車庫高と旋回は違う<\/h2>/g) || []).length, 1)
  assert.doesNotMatch(html, /燃料費[、は]?[0-9,]+円|実燃費は15\.2/)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
