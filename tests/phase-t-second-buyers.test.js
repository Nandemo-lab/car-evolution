import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phaseTSecondBuyers } from '../src/data/phase-t-second-buyers.js'

test('five independent buyer questions have manufacturer evidence, actual inspection and model links', async () => {
  assert.equal(phaseTSecondBuyers.length, 5)
  assert.equal(new Set(gradeDecisionGuides.map(x => x.slug)).size, gradeDecisionGuides.length)
  const officialHosts = new Set(['u-catch.daihatsu.co.jp', 'www.daihatsu.com', 'www.suzuki.co.jp'])
  for (const page of phaseTSecondBuyers) {
    assert.ok(page.facts.length >= 5 && page.sources.length >= 3)
    assert.ok(page.sources.every(([, url]) => officialHosts.has(new URL(url).host)))
    assert.ok(page.inspection.length > 85 && page.fieldCheck.length > 85 && page.decision.length > 80)
    const html = await readFile(new URL('../' + page.slug + '.html', import.meta.url), 'utf8')
    const model = await readFile(new URL('../cars/' + page.car + '.html', import.meta.url), 'utf8')
    assert.ok(html.includes('href="' + page.related + '"') && html.includes('href="' + page.actionHref + '"'))
    assert.ok(html.includes('src="' + page.image + '"') && html.includes('メーカー公式資料'))
    assert.ok(model.includes('href="/' + page.slug + '.html"'))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--slug=' + page.slug, '--check'])
  }
})

test('manufacturer rows keep year, drive, powertrain and fuel test values with their own variant', () => {
  const pairs = [
    ['tanto', 'daihatsu-201310-tanto-x-sa-ff', 'daihatsu-201312-tanto-10086163', 28, 26],
    ['tanto', 'daihatsu-201310-tanto-x-sa-ff', 'daihatsu-201310-tanto-10085047', 28, 25.8],
    ['solio', 'suzuki-202501-solio-z12e-mg-ff', 'suzuki-202501-solio-hybrid-mz-z12e-ff', 22, 22],
    ['solio', 'suzuki-202501-solio-hybrid-mz-z12e-ff', 'suzuki-202501-solio-hybrid-mz-z12e-4wd', 22, 20.7],
    ['spacia', 'suzuki-202311-spacia-custom-1', 'suzuki-202311-spacia-custom-xs-turbo-ff', 23.9, 21.9],
  ]
  for (const [index, [car, left, right, leftKm, rightKm]] of pairs.entries()) {
    const all = Array.from({ length: 6 }, (_, n) => availableComparisonSpecs(car, n)).flat()
    const rows = [left, right].map(id => all.find(row => row.id === id))
    assert.ok(rows.every(Boolean), phaseTSecondBuyers[index].slug)
    assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [leftKm, rightKm])
    assert.ok(phaseTSecondBuyers[index].sources.some(([, url]) => url === rows[0].source))
    assert.ok(phaseTSecondBuyers[index].sources.some(([, url]) => url === rows[1].source))
  }
})
