import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase102NboxJoyBlackTurboGuide as guide } from '../src/data/phase102-nbox-joy-black-turbo-guide.js'

test('2026 JOY BLACK STYLE separates common nav from turbo cabin equipment and both drives', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /2,385,900円.*2,592,700円.*2,531,100円.*2,737,900円/)
  assert.match(guide.answer, /206,800円/)
  assert.match(guide.answer, /ナビ.*カメラは両方に標準/)
  assert.ok(guide.facts.some(([label, value]) => label === '通常JOYとの価格差' && value.includes('404,800円')))
  assert.ok(guide.facts.some(([label, value]) => label === '塗装を揃える' && value.includes('82,500円差')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /左右独立式リアセンターアームレスト/)
  const older = await readFile(new URL('../nbox-jf5-2026-joy-black-style-equipment.html', import.meta.url), 'utf8')
  assert.ok(older.includes(`/${guide.slug}.html`))
  assert.match(older, /黒い外装の差額にナビ・カメラを混ぜない/)
})
