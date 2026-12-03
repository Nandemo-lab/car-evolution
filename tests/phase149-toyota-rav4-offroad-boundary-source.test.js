import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const slug = 'rav4-50-2020-adventure-offroad-package'

test('RAV4 2020 OFFROAD judgment keeps 2022 package II separate after regeneration', async () => {
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(guide.decisionNote?.title, '2022年のOFFROAD package Ⅱを候補に追加する場合')
  assert.equal((html.match(/<h2>2022年のOFFROAD package Ⅱを候補に追加する場合<\/h2>/g) || []).length, 1)
  for (const phrase of ['2022年10月', 'GORI GORI BLACK', '交差点検知', '2020年', '最低地上高', '10mm', '全高値へ機械的に転用しません', 'Ⅰ／Ⅱ', '用品込み寸法']) {
    assert.ok(html.includes(phrase), phrase)
  }
  for (const [, href] of guide.sources) assert.ok(html.includes(href), href)
  execFileSync(process.execPath, ['scripts/render-grade-decision-guides.mjs', `--slug=${slug}`, '--check'], { cwd: new URL('../', import.meta.url) })
})
