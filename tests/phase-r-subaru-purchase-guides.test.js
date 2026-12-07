import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phaseRSubaruPurchaseGuides } from '../src/data/phase-r-subaru-purchase-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('five distinct Subaru purchase decisions keep their manufacturer grade and year boundaries', async () => {
  assert.equal(phaseRSubaruPurchaseGuides.length, 5)
  for (const guide of phaseRSubaruPurchaseGuides) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    assert.ok(guide.sources.length >= 2 && guide.sources.every(([, url]) => url.startsWith('https://')))
    assert.ok(guide.facts.length >= 5 && guide.checkSteps.length === 3)
    assert.ok(guide.inspection.length > 70 && guide.fieldCheck.length > 70 && guide.decision.length > 70)
    assert.ok(relatedEditorialGuides({ guides: [], generations: [] }, guide.car).some(item => item.href === `/${guide.slug}.html`))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.match(html, /車検証|装備票/)
    assert.match(html, /SUBARU/)
    const modelHtml = await readFile(new URL(`../cars/${guide.car}.html`, import.meta.url), 'utf8')
    assert.ok(modelHtml.includes(`href="/${guide.slug}.html"`))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${guide.slug}`])
  }
  const [crosstrek, outback, forester, cabin, garage] = phaseRSubaruPurchaseGuides
  assert.match(crosstrek.answer, /FWD.*AWD/)
  assert.match(outback.answer, /2023年9月.*広角単眼カメラ/)
  assert.match(forester.answer, /235\/50R19.*225\/55R18/)
  assert.match(cabin.answer, /本革シート装着車に限ります.*撥水ポリウレタンシート/)
  assert.match(garage.answer, /全長215mm・全幅45mm.*全高55mm/)
})
