import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { familyFourWheelGuides } from '../src/data/phase-new-family-4wd-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import noah from '../src/cars/noah.js'
import sienta from '../src/cars/sienta.js'

test('the two buying questions use distinct Toyota catalog rows and preserve seat and parking differences', () => {
  const noahRows = availableComparisonSpecs('noah', 3)
  const sientaRows = availableComparisonSpecs('sienta', 2)
  const gasEight = noahRows.find(row => row.id === '2022-10141648')
  const hevSeven = noahRows.find(row => row.id === '2022-10141633')
  const compactSeven = sientaRows.find(row => row.id === '2022-10144757')
  assert.deepEqual([gasEight.seats, hevSeven.seats, compactSeven.seats], [8, 7, 7])
  assert.deepEqual([gasEight.height, hevSeven.height, compactSeven.height], [1925, 1925, 1715])
  assert.deepEqual([gasEight.fuelEconomy.kmPerL, hevSeven.fuelEconomy.kmPerL, compactSeven.fuelEconomy.kmPerL], [14.3, 22, 25.3])
  assert.deepEqual(familyFourWheelGuides.map(item => item.slug), [
    'noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven',
    'noah90-sienta10-efour-seven-garage-family',
  ])
  for (const row of [gasEight, hevSeven, compactSeven]) {
    assert.ok(familyFourWheelGuides.some(item => item.sources.some(([, href]) => href === row.source)))
  }
  assert.ok(noah.guides.some(item => item.href === `/${familyFourWheelGuides[0].slug}.html`))
  assert.ok(noah.guides.some(item => item.href === `/${familyFourWheelGuides[1].slug}.html`))
  assert.ok(sienta.guides.some(item => item.href === `/${familyFourWheelGuides[1].slug}.html`))
})

test('published guides match their durable source and link to existing decisions', async () => {
  execFileSync(process.execPath, [new URL('../scripts/render-family-4wd-guides.mjs', import.meta.url).pathname, '--check'])
  for (const guide of familyFourWheelGuides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.decision))
    assert.ok(html.includes(`<h2>${guide.caseTitle}</h2>`))
    assert.ok(html.includes('table-scroll') && !html.includes('<img '))
    for (const [href] of guide.related) await access(new URL(`..${href}`, import.meta.url))
  }
  assert.match(familyFourWheelGuides[0].caseText, /8人なら7人仕様は候補から外れます/)
  assert.match(familyFourWheelGuides[1].caseText, /1925mmは数値上超過/)
})
