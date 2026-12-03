import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase99StepwgnBlackEditionsYearGuide as guide } from '../src/data/phase99-stepwgn-black-editions-year-guide.js'

test('2025 PREMIUM LINE and 2026 SPADA BLACK EDITION keep distinct base grades and wheels', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /PREMIUM LINE.*4,406,600円/)
  assert.match(guide.answer, /SPADA BLACK EDITION.*4,185,500円/)
  assert.match(guide.answer, /17インチ.*16インチ/)
  assert.ok(guide.facts.some(([label, value]) => label === '後方支援' && value.includes('マルチビューカメラ装備車に限る')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /221,100円/)
  const prior = await readFile(new URL('../stepwgn-2026-spada-black-edition.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /2025年のPREMIUM LINE BLACK EDITIONは別仕様/)
})
