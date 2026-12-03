import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase101StepwgnGateParkingGuide as guide } from '../src/data/phase101-stepwgn-gate-parking-guide.js'

test('2015 swing subdoor and 2025 power gate retain distinct installation and clearance conditions', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /タイプ別設定.*3段階/)
  assert.match(guide.answer, /メモリー機能付パワーテールゲート/)
  assert.match(guide.answer, /全2015年車.*全2025年車に標準装備と決めず/)
  assert.ok(guide.facts.some(([label, value]) => label === '安全装備の年次' && value.includes('メーカーオプション')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /後方と上方の余裕/)
  const older = await readFile(new URL('../stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used.html', import.meta.url), 'utf8')
  assert.ok(older.includes(`/${guide.slug}.html`))
  assert.match(older, /2015年型の後部ドアを車庫でも試す/)
})
