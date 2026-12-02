import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase21PowertrainGradeGuides } from '../src/data/phase21-powertrain-grade-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('2012 CX-5 launch comparison keeps gasoline and diesel FF on the same JC08 basis', async () => {
  const guide = phase21PowertrainGradeGuides[0]
  const specs = availableComparisonSpecs('cx-5', 2)
  const gas = specs.find(spec => spec.id === 'mazda-201202-cx5-ke-20s-ff')
  const diesel = specs.find(spec => spec.id === 'mazda-201202-cx5-ke-xd-ff')
  assert.ok(gas && diesel)
  assert.equal(gas.drive, 'FF')
  assert.equal(diesel.drive, 'FF')
  assert.equal(gas.fuelEconomy.cycle, 'JC08')
  assert.equal(diesel.fuelEconomy.cycle, 'JC08')
  assert.deepEqual([gas.fuelEconomy.kmPerL, diesel.fuelEconomy.kmPerL], [16, 18.6])
  assert.equal(diesel.weight - gas.weight, 70)
  assert.ok(guide.sources.some(([, url]) => url === gas.source))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('380,000円') && html.includes('JC08'))
  assert.ok(guide.sources.every(([, url]) => html.includes(url)))
  assert.ok(html.includes('照合済み制作画像はありません'))
  assert.ok(!html.includes('<img '))
})

test('2025 Corolla Cross G/Z equipment decision does not imply a fuel-saving payback', async () => {
  const guide = phase21PowertrainGradeGuides[1]
  const specs = availableComparisonSpecs('corolla-cross', 0)
  const g = specs.find(spec => spec.id === '2025-10158209')
  const z = specs.find(spec => spec.source?.endsWith('/202505/10158206/'))
  assert.ok(g && z)
  assert.equal(g.drive, 'FF')
  assert.equal(z.drive, 'FF')
  assert.equal(g.fuelEconomy.kmPerL, z.fuelEconomy.kmPerL)
  assert.equal(z.weight - g.weight, 30)
  assert.ok(guide.sources.some(([, url]) => url === g.source))
  assert.ok(guide.sources.some(([, url]) => url === z.source))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('670,000円') && html.includes('メーカーオプション'))
  assert.ok(guide.sources.every(([, url]) => html.includes(url)))
  assert.ok(html.includes('照合済み制作画像はありません'))
  assert.ok(!html.includes('<img '))
})

test('2012 CX-5 XD FF/4WD comparison fixes the same diesel grade and cycle', async () => {
  const guide = phase21PowertrainGradeGuides[2]
  const specs = availableComparisonSpecs('cx-5', 2)
  const ff = specs.find(spec => spec.id === 'mazda-201202-cx5-ke-xd-ff')
  const awd = specs.find(spec => spec.id === 'mazda-201202-cx5-ke-xd-awd')
  assert.ok(ff && awd)
  assert.equal(ff.code, 'LDA-KE2FW')
  assert.equal(awd.code, 'LDA-KE2AW')
  assert.equal(ff.fuelEconomy.cycle, 'JC08')
  assert.equal(awd.fuelEconomy.cycle, 'JC08')
  assert.equal(awd.weight - ff.weight, 100)
  assert.deepEqual([ff.fuelEconomy.kmPerL, awd.fuelEconomy.kmPerL], [18.6, 18])
  assert.ok(guide.sources.some(([, url]) => url === ff.source && url === awd.source))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('210,000円') && html.includes('最低地上高210mm'))
  assert.ok(html.includes('照合済み制作画像はありません'))
  assert.ok(!html.includes('<img '))
})

test('new guides are indexed once and linked from their model pages', async () => {
  for (const guide of phase21PowertrainGradeGuides) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const car = (await import(`../src/cars/${guide.car}.js`)).default
    assert.ok(relatedEditorialGuides(car, guide.car).some(item => item.href === `/${guide.slug}.html`))
  }
})
