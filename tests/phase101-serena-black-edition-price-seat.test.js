import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('November Black Edition compares each drive to its own regular grade and preserves followups', () => {
  const guide = gradeDecisionGuides.find(g => g.slug === 'serena-c28-2026-black-edition')
  assert.ok(guide.sources.some(([, url]) => url.endsWith('/261105-01-j')))
  assert.equal(3_932_500 - 3_822_500, 110_000)
  assert.equal(4_298_800 - 4_188_800, 110_000)
  assert.match(guide.answer, /通常ハイウェイスターVは8人・3,822,500円、Black Editionは7人・3,932,500円/)
  assert.match(guide.answer, /通常もBlack Editionも7人で4,188,800円／4,298,800円/)
  assert.match(guide.inspection, /8人乗る日がある家庭はe-POWER・2WDのBlack Editionを同人数の候補にしません/)
  const html = readFileSync(new URL('../serena-c28-2026-black-edition.html', import.meta.url), 'utf8')
  for (const marker of ['autech', 'seats', 'snow']) {
    assert.equal((html.match(new RegExp(`data-phase73-black-followup="${marker}"`, 'g')) ?? []).length, 1)
  }
  assert.match(html, /serena-c28-2026-black-epower-2wd-e4orce-snow\.html/)
})
