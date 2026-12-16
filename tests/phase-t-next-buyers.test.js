import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { phaseTNextBuyers } from '../src/data/phase-t-next-buyers.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('eight distinct manufacturer-backed purchase decisions render and are reachable from their models', async () => {
  assert.equal(phaseTNextBuyers.length, 8)
  assert.equal(new Set(phaseTNextBuyers.map(page => page.slug)).size, 8)
  assert.equal(new Set(gradeDecisionGuides.map(page => page.slug)).size, gradeDecisionGuides.length)
  for (const page of phaseTNextBuyers) {
    assert.ok(page.sources.length >= 3)
    assert.ok(page.sources.every(([, url]) => /^https:\/\/(global\.toyota|toyota\.jp|global\.honda|www\.honda\.co\.jp|www\.mazda\.co\.jp|newsroom\.mazda\.com)\//.test(url)))
    assert.ok(page.facts.length >= 5 && page.inspection.length > 90 && page.fieldCheck.length > 70 && page.decision.length > 80)
    const html = await readFile(new URL('../' + page.slug + '.html', import.meta.url), 'utf8')
    const model = await readFile(new URL('../cars/' + page.car + '.html', import.meta.url), 'utf8')
    assert.ok(model.includes('href="/' + page.slug + '.html"'), 'missing model link ' + page.slug)
    assert.ok(html.includes('<link rel="icon"') && html.includes('href="/cars/' + page.car + '.html"'))
    assert.ok(html.includes('href="' + page.related + '"') && html.includes('href="' + page.actionHref + '"'))
    assert.ok(html.includes('メーカー公式資料') && html.includes('現車'))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--slug=' + page.slug, '--check'])
  }
})

test('the advice keeps mutually exclusive manufacturer specifications separate', () => {
  const [noah, cross, doors, winter, hondaYears, hondaDrive, mazdaFuel, mazdaGearbox] = phaseTNextBuyers
  assert.match(noah.answer, /8人.*7人/)
  assert.match(cross.answer, /40mm幅広く45mm高い/)
  assert.match(doors.answer, /1600kg.*1610kg/)
  assert.match(winter.answer, /45mm高く.*20mm超過/)
  assert.match(hondaYears.answer, /930kg.*960kg/)
  assert.match(hondaDrive.answer, /960kg.*1010kg/)
  assert.match(mazdaFuel.answer, /14\.0km\/L.*16\.6km\/L/)
  assert.match(mazdaGearbox.answer, /2\.1km\/L差を変速機だけの効果とは言えません/)
})
