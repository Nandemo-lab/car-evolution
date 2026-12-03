import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase103Nbox2026SlopeGuide as guide } from '../src/data/phase103-nbox-2026-slope-guide.js'

test('2026 N-BOX slope purchase keeps both bodies tax exempt and distinct doors', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /FF1,946,000円／4WD2,078,000円.*FF2,443,500円／4WD2,575,500円/)
  assert.match(guide.answer, /497,500円差/)
  assert.match(guide.answer, /消費税を再加算せず/)
  assert.ok(guide.facts.some(([label, value]) => label === 'スロープと点検条件' && value.includes('200kg以内') && value.includes('12／24か月')))
  assert.match(guide.facts.find(([label]) => label === '駆動別の車庫と小回り')?.[1] ?? '', /JF5（FF）は全高1,790mm・最小回転半径4.5m、JF6（4WD）は全高1,815mm・4.8m/)
  assert.match(guide.facts.find(([label]) => label === 'ボディ別の車重と公表燃費')?.[1] ?? '', /通常FF960kg／4WD1,020kg、CUSTOM FF980kg／4WD1,030kg.*通常FF21.1／4WD19.1km\/L、CUSTOM FF20.7／4WD18.8km\/L/)
  assert.match(guide.fieldCheck, /JF5の全高1,790mmとJF6の1,815mmを車庫の実測高さと照合/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /LEDバックドアランプ/)
  const prior = await readFile(new URL('../nbox-jf3-2019-custom-slope-l-vs-standard-l-equipment.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /2026年のスロープは年次と非課税額を取り直す/)
})
