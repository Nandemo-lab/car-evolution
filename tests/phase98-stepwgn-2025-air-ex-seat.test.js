import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase98Stepwgn2025AirExSeatGuide as guide } from '../src/data/phase98-stepwgn-2025-air-ex-seat-guide.js'

test('2025 AIR EX seat choices preserve launch combinations and equipment conditions', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /FF7人3,543,100円/)
  assert.match(guide.answer, /4WD8人3,785,100円/)
  assert.match(guide.answer, /e:HEV AIR EXはFF7人3,938,000円・8人3,960,000円/)
  assert.match(guide.answer, /22,000円/)
  assert.match(guide.answer, /オットマンはキャプテンシート用/)
  assert.ok(guide.facts.some(([label, value]) => label === '安全支援の条件' && value.includes('マルチビューカメラシステム装備車のみ')))
  assert.equal(guide.actionHref, '/choose-two-vehicles.html?leftCar=stepwgn')
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /3,785,100円/)
  assert.match(html, /後退出庫サポート/)
  const older = await readFile(new URL('../stepwgn-rp7-2022-spada-4wd-seven-eight-seat-option.html', import.meta.url), 'utf8')
  assert.ok(older.includes(`/${guide.slug}.html`))
  assert.match(older, /AIR EXの座席・ゲートと後方支援/)
})
