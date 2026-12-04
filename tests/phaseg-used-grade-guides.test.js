import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseGUsedGradeGuides } from '../src/data/phaseg-used-grade-guides.js'
import roomy from '../src/cars/roomy.js'
import sienta from '../src/cars/sienta.js'
import noah from '../src/cars/noah.js'
import voxy from '../src/cars/voxy.js'

test('three distinct car-specific decisions use exact verified catalog rows and durable generated pages', async () => {
  assert.equal(phaseGUsedGradeGuides.length, 3)
  assert.equal(new Set(phaseGUsedGradeGuides.map(guide => guide.slug)).size, 3)
  execFileSync(process.execPath, [new URL('../scripts/render-phaseg-used-grade-guides.mjs', import.meta.url).pathname, '--check'])
  for (const guide of phaseGUsedGradeGuides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    for (const [model, generation, id] of [guide.left, guide.right]) {
      const spec = availableComparisonSpecs(model, generation).find(row => row.id === id)
      assert.ok(spec?.source && html.includes(spec.source) && html.includes(spec.code), id)
      assert.ok(html.includes(`${spec.fuelEconomy.kmPerL.toFixed(1)}km/L`), id)
    }
    assert.ok(html.includes(guide.answer) && html.includes(guide.decision), guide.slug)
    assert.ok(html.includes('照合済み制作画像はありません') && !html.includes('<img '), guide.slug)
    for (const [url] of guide.related) await access(new URL(`..${url}`, import.meta.url))
    for (const model of new Set([guide.left[0], guide.right[0]])) {
      const car = { roomy, sienta, noah, voxy }[model]
      assert.ok(car.guides.some(item => item.href === `/${guide.slug}.html`), `${model}: ${guide.slug}`)
    }
  }
})

test('preview mobile CI covers the three new and two earlier guides at 375, 390, and 430 pixels', async () => {
  const script = await readFile(new URL('../scripts/mobile-visual-gate.mjs', import.meta.url), 'utf8')
  for (const slug of [...phaseGUsedGradeGuides.map(guide => guide.slug), 'noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven', 'noah90-sienta10-efour-seven-garage-family']) {
    assert.ok(script.includes(`'/${slug}.html'`), slug)
  }
  assert.ok(script.includes('const widths = [375, 390, 430]'))
})
