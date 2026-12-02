import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase20SixthBuyerGuides } from '../src/data/phase20-sixth-buyer-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('2026 Noah S-X/S-G guide fixes the same seven-seat FF columns and prices', async () => {
  const [guide] = phase20SixthBuyerGuides
  assert.equal(phase20SixthBuyerGuides.length, 1)
  const specs = availableComparisonSpecs('noah', 3)
  const sx = specs.find(spec => spec.id === 'toyota-202605-noah-hybrid-sx-ff-seven')
  const sg = specs.find(spec => spec.id === 'toyota-202605-noah-hybrid-sg-ff-seven')
  assert.ok(sx && sg)
  assert.equal(sx.seats, 7)
  assert.equal(sg.seats, 7)
  assert.equal(sx.drive, 'FF')
  assert.equal(sg.drive, 'FF')
  assert.equal(sx.fuelEconomy.kmPerL, 23.8)
  assert.equal(sg.fuelEconomy.kmPerL, 23.6)
  assert.equal(sg.weight - sx.weight, 10)
  assert.ok(guide.sources.some(([, href]) => href === sx.source))
  assert.ok(guide.sources.some(([, href]) => href === sg.source))
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  const model = (await import('../src/cars/noah.js')).default
  assert.ok(relatedEditorialGuides(model, 'noah').some(item => item.href === `/${guide.slug}.html`))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('438,900円') && html.includes('オプション装着車'))
  assert.ok(guide.sources.every(([, href]) => html.includes(href)))
  assert.ok(html.includes('照合済み制作画像はありません'))
  assert.ok(!html.includes('<img '))
})
