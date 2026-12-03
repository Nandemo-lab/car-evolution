import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase100Stepwgn30thGuide as guide } from '../src/data/phase100-stepwgn-30th-guide.js'

test('2025 December 30th grades share equipment while excluding eight seats', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /4,098,600円.*4,159,100円.*60,500円/)
  assert.match(guide.answer, /マルチビューカメラ.*2列目ヒーター/)
  assert.match(guide.answer, /8人乗りへ30周年価格を適用しない/)
  assert.ok(guide.facts.some(([label, value]) => label === '発売と座席' && value.includes('e:HEV・FF・7人')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /160,600円/)
  const older = await readFile(new URL('../stepwgn-2025-air-ex-seven-eight-seat-tailgate.html', import.meta.url), 'utf8')
  assert.ok(older.includes(`/${guide.slug}.html`))
  assert.match(older, /12月発売の30周年仕様は7人乗り限定/)
})
