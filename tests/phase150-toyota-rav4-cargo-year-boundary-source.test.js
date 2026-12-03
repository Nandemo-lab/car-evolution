import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'rav4-50-2019-deck-board-stroller'

test('2019 RAV4 deck capacity is not assigned to the 2022 OFFROAD package II on regeneration', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionNote?.title, '2022年Adventure特別仕様も候補にする場合')
  assert.equal((html.match(/<h2>2022年Adventure特別仕様も候補にする場合<\/h2>/g) || []).length, 1)
  for (const phrase of ['2019年発売車', '580L', '542L', 'VDA社内測定値', '2022年Ⅱの荷室容量として使いません', 'ベビーカー', '用品込み', 'カタログ全高から荷室の開口や駐車可否を推測しません']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
