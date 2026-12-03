import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Roomy 2016/2020 powered-door and USB judgment survives regeneration', async () => {
  const slug = 'roomy-2016-vs-2020-welcome-slide-usb-family'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '同じ「電動スライド」でも使い方を分ける')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>同じ「電動スライド」でも使い方を分ける</h2>').length - 1, 1)
  for (const phrase of ['ウェルカムパワースライド', 'USB端子', '予約開閉', '初度登録2020年']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
