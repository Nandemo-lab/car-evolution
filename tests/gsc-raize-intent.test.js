import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import raize from '../src/cars/raize.js'
const obs=JSON.parse(readFileSync(new URL('../docs/operations/gsc-raize-intent-20261218.json',import.meta.url),'utf8'))
test('exact Raize query pairs measured; no projected clicks treated as actual',()=>{
  assert.deepEqual([obs.from,obs.through,obs.path,obs.clicks,obs.impressions,obs.ctrPercent,obs.averagePosition],['2026-11-19','2026-12-16','/cars/raize.html',5,277,1.8,5.9])
  assert.equal(obs.visibleQueryExamples.slice(0,3).reduce((a,q)=>a+q.impressions,0),61)
  assert(obs.visibleQueryExamples.every(q=>q.clicks===0))
})
test('one generation, explicit type pair distinctions with existing official sources',()=>{
  assert.equal(raize.generations.length,1)
  assert.equal(raize.generations[0].code,'A200A / A201A / A202A / A210A')
  assert.match(raize.quickGuide.intro,/A200A.*1\.0Lターボ2WD.*A210A.*1\.0Lターボ4WD.*A201A.*1\.2Lガソリン2WD.*A202A.*ハイブリッド2WD/)
  assert.deepEqual(raize.quickGuide.items.map(x=>x.title),['A200AとA210A：2WDか4WDか','A201AとA202A：1.2Lガソリンかハイブリッドか','A200AとA201A：1.0Lターボと1.2Lガソリン'])
  assert.match(raize.generationGuide.intro,/世代交代とは限りません/)
  assert(raize.references.items.every(x=>x.url.startsWith('https://global.toyota/jp/')))
})
test('existing model-specific comparisons and generic cost tools retain exact local paths',()=>{
  const paths=raize.quickGuide.links.map(x=>x.href)
  assert.deepEqual(paths,['/raize-2019-g-ff-4wd-city-suv.html','/raize-2021-g-hybrid-gas-purchase-cost.html','/raize-2019-vs-2021-gas-ff-turbo-na.html','/choose-two-vehicles.html','/car-tax-insurance-maintenance-budget.html'])
})
