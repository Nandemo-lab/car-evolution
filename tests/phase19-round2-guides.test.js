import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { phase19Round2Guides } from '../src/data/phase19-round2-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('round-two guides are individual manufacturer-sourced buyer decisions linked from their model', async () => {
  assert.ok(phase19Round2Guides.length >= 27)
  assert.equal(new Set(phase19Round2Guides.map(item => item.slug)).size, phase19Round2Guides.length)
  for (const guide of phase19Round2Guides) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const model = (await import(`../src/cars/${guide.car}.js`)).default
    // A reviewed guide may be promoted to the model's primary links. The\n    // related list deliberately excludes duplicates; require exactly one destination.\n    const links = [...(model.guides || []), ...relatedEditorialGuides(model, guide.car)]\n    assert.equal(links.filter(item => item.href === `/${guide.slug}.html`).length, 1, guide.slug)
    await access(new URL(`..${guide.related}`, import.meta.url))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.inspection), guide.slug)
    assert.ok(guide.facts.length >= 5 && guide.checkSteps.length === 3)
    assert.ok(guide.checkSteps.every(step => html.includes(step)), guide.slug)
    assert.ok(guide.sources.length >= 2 && guide.sources.every(([, href]) => html.includes(href)), guide.slug)
    assert.equal((html.match(/照合済み制作画像はありません/g) ?? []).length, 1, guide.slug)
    assert.ok(!html.includes('<img '), guide.slug)
  }
})
