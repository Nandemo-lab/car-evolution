import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2017 Harrier PREMIUM launch-price and drive caveat survives regeneration', async () => {
  const slug = 'harrier-60-2017-turbo-vs-hybrid-ff-awd'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '発売時価格は駆動を固定して読み替える')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>発売時価格は駆動を固定して読み替える</h2>').length - 1, 1)
  assert.equal(html.split('<h2>2017年PREMIUMでもターボFFとハイブリッドE-Fourは別条件</h2>').length - 1, 1)
  assert.ok(html.includes('型式、変速機、駆動を見積書へ記載'))
  for (const phrase of ['3,519,720円', '3,714,120円', '4,074,840円', '動力も駆動も異なる', '360,720円']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
