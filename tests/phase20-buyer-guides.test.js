import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { phase20BuyerGuides } from '../src/data/phase20-buyer-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const selected = [
  ['spacia:0', 'suzuki-201612-spacia-custom-z-turbo-ff', 'suzuki-201612-spacia-custom-z-na-ff', 1735, 1735],
  ['n-box:0', 'honda-201502-nbox-modulox-natural-ff', 'honda-201502-nbox-custom-g-4wd', 1765, 1800],
  ['noah:3', 'toyota-202605-noah-hybrid-sx-ff-seven', 'toyota-202605-noah-hybrid-sx-4wd-seven', 1895, 1925],
  ['alphard:1', 'toyota-201111-alphard-hybrid-g-4wd-seven', 'toyota-201111-alphard-350s-4wd-seven', 1905, 1915],
  ['forester:1', 'subaru-200402-forester-sti-awd-6mt', 'subaru-200512-forester-sti-awd-6mt', 1550, 1550],
]

test('five distinct decisions use exact published grade rows and link back from models', async () => {
  assert.equal(phase20BuyerGuides.length, selected.length)
  assert.equal(new Set(phase20BuyerGuides.map(item => item.slug)).size, selected.length)
  for (const [index, guide] of phase20BuyerGuides.entries()) {
    const [generation, left, right, leftHeight, rightHeight] = selected[index]
    const [slug, generationIndex] = generation.split(':')
    const specs = availableComparisonSpecs(slug, Number(generationIndex))
    const first = specs.find(item => item.id === left)
    const second = specs.find(item => item.id === right)
    assert.ok(first && second, guide.slug)
    assert.equal(first.height, leftHeight)
    assert.equal(second.height, rightHeight)
    assert.ok(guide.sources.some(([, url]) => url === first.source), guide.slug)
    assert.ok(guide.sources.some(([, url]) => url === second.source), guide.slug)
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const model = (await import(`../src/cars/${guide.car}.js`)).default
    assert.ok(relatedEditorialGuides(model, guide.car).some(item => item.href === `/${guide.slug}.html`), guide.slug)
    await access(new URL(`..${guide.related}`, import.meta.url))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.inspection), guide.slug)
    assert.ok(guide.facts.length >= 6 && guide.checkSteps.length === 3, guide.slug)
    assert.ok(guide.checkSteps.every(step => html.includes(step)), guide.slug)
    assert.ok(guide.sources.length >= 2 && guide.sources.every(([, href]) => html.includes(href)), guide.slug)
    assert.equal((html.match(/照合済み制作画像はありません/g) ?? []).length, 1, guide.slug)
    assert.ok(!html.includes('<img '), guide.slug)
  }
})

test('Modulo X keeps its individual-inspection design height and missing fuel economy explicit', () => {
  const modulo = availableComparisonSpecs('n-box', 0).find(item => item.id === selected[1][1])
  assert.match(modulo.sourceCondition, /設計参考値/)
  assert.equal(modulo.fuelEconomy, undefined)
  assert.match(phase20BuyerGuides[1].decision, /個体|当該車両/)
})
