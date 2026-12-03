import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2019/2021 Raize Z gasoline FF release-price and engine judgement survives regeneration', async () => {
  const slug = 'raize-2019-vs-2021-gas-ff-turbo-na'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionNote?.title, '同じZ・ガソリンFFの発表価格を比較')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>同じZ・ガソリンFFの発表価格を比較</h2>').length - 1, 1)
  for (const phrase of ['2,060,000円', '2,039,000円', '21,000円', '5BA-A200A', '5BA-A201A', '4WDの1.0Lターボ継続']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
