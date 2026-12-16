import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phaseUCrossBrandBuyers } from '../src/data/phase-u-cross-brand-buyers.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

const cases = [
  ['nbox-jf5-2023-vs-solio-mg-2025-fifth-seat-garage', 'n-box', ['3395×1475×1790', '3810×1645×1745'], ['415mm', '170mm']],
  ['forester-sk9-2018-xbreak-vs-cx5-kf-xd-proactive-2018-winter', 'forester', ['4625×1815×1730', '4545×1840×1690'], ['80mm', '25mm']],
  ['kicks-p15-2022-x-vs-vezel-rv5-2021-ehev-x-garage', 'kicks', ['4290×1760×1605', '4330×1790×1580'], ['40mm', '30mm']],
]

test('cross-brand comparisons preserve two exact manufacturer grade/year sheets and separate purchase decisions', async () => {
  assert.equal(phaseUCrossBrandBuyers.length, 3)
  for (const [slug, car, dimensions, margins] of cases) {
    const guide = phaseUCrossBrandBuyers.find(item => item.slug === slug)
    assert.ok(guide)
    assert.equal(guide.car, car)
    assert.equal(gradeDecisionGuides.filter(item => item.slug === slug).length, 1)
    const sourceHosts = new Set(guide.sources.map(([, link]) => new URL(link).hostname.replace(/^www\./, '')))
    assert.ok(sourceHosts.size >= 2, slug)
    assert.ok(guide.sources.some(([, link]) => /pdf|catalog\/grade/.test(link)), slug)
    assert.equal(guide.decisionTable.rows.length, 3)
    const article = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    for (const size of dimensions) assert.ok(article.includes(size), `${slug}: ${size}`)
    for (const margin of margins) assert.ok(article.includes(margin), `${slug}: ${margin}`)
    assert.ok(article.includes('<table>'))
    assert.ok(article.includes('メーカー公式資料'))
    assert.ok(article.includes('見積'))
    assert.ok(article.includes(`href="/cars/${car}.html"`))
    const model = await readFile(new URL(`../cars/${car}.html`, import.meta.url), 'utf8')
    assert.ok(model.includes(`href="/${slug}.html"`), slug)
  }
})

test('fuel cycles, options, and warranty terms are not treated as identical', () => {
  const [family, winter, hybrid] = phaseUCrossBrandBuyers
  assert.match(family.inspection, /MG.*MZ/)
  assert.match(winter.facts[3][1], /JC08.*WLTC/)
  assert.match(hybrid.inspection, /2020年キックスの旧仕様/)
  assert.match(hybrid.inspection, /2022年7月改良後X/)
  assert.ok(phaseUCrossBrandBuyers.every(item => /保証/.test(item.decision)))
})
