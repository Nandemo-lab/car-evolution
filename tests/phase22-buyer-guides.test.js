import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase22BuyerGuides } from '../src/data/phase22-buyer-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('Vitz to Yaris used-hybrid decision keeps model, grade and test cycles distinct', async () => {
  const guide = phase22BuyerGuides[0]
  const yaris = availableComparisonSpecs('yaris', 3)
  const z = yaris.find(spec => spec.id === 'catalog-202002-10127860')
  assert.equal(z?.code, '6AA-MXPH10')
  assert.deepEqual([z.length, z.width, z.height, z.wheelbase], [3940, 1695, 1500, 2550])
  assert.equal(z.fuelEconomy.cycle, 'WLTC')
  const vitz = availableComparisonSpecs('yaris', 2)
  assert.ok(vitz.some(spec => spec.code === 'DAA-NHP130' && spec.fuelEconomy?.cycle === 'JC08'))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('34.4km/L') && html.includes('35.8km/L'))
  assert.ok(html.includes('JC08') && html.includes('WLTC'))
  assert.ok(html.includes('異なる試験方式'))
  assert.ok(html.includes('https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS/202002/10127862/'))
  assert.ok(!html.includes('<img '))
})

test('2017 N-BOX G-EX NA and turbo comparison does not mix later or 4WD specifications', async () => {
  const guide = phase22BuyerGuides[1]
  const specs = availableComparisonSpecs('n-box', 1)
  const na = specs.find(spec => spec.grade.includes('G・EX Honda SENSING') && spec.drive === 'FF' && spec.weight === 930 && spec.fuelEconomy?.kmPerL === 27)
  const turbo = specs.find(spec => spec.grade.includes('G・EXターボ Honda SENSING') && spec.drive === 'FF' && spec.weight === 940 && spec.fuelEconomy?.kmPerL === 25.6)
  assert.ok(na && turbo)
  assert.equal(na.code, 'DBA-JF3')
  assert.equal(turbo.code, 'DBA-JF3')
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('1,596,240円') && html.includes('1,749,600円'))
  assert.ok(html.includes('153,360円') && html.includes('25.6km/L'))
  assert.ok(html.includes('https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1'))
  assert.ok(!html.includes('<img '))
})

test('two distinct guides have one entry each and are discoverable on their model pages', async () => {
  for (const guide of phase22BuyerGuides) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    assert.ok(guide.sources.length >= 2 && guide.facts.length >= 4)
    const car = (await import(`../src/cars/${guide.car}.js`)).default
    assert.ok(relatedEditorialGuides(car, guide.car).some(item => item.href === `/${guide.slug}.html`))
  }
})
