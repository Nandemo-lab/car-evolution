import {test} from 'node:test'
import assert from 'node:assert/strict'
import stepwgn from '../src/cars/stepwgn.js'
import insight from '../src/cars/insight.js'

test('STEP WGN retains six generations and exposes Japanese model and code in title',()=>{
  assert.equal(stepwgn.generations.length,6)
  assert.equal(stepwgn.generations.at(-1).code,'RP6〜RP8')
  assert.match(stepwgn.seo.title,/ステップワゴン歴代・型式一覧/)
  assert.match(stepwgn.seo.description,/RP1〜5とRP6〜8/)
})
test('STEP WGN historical price comparison and gate geometry are scoped',()=>{
  const [gate,power,seat,garage]=stepwgn.quickGuide.items
  for(const v of ['350／400mm','610／640mm','830／760mm'])assert(gate.text.includes(v))
  assert.match(power.text,/RP6がガソリンFF、RP7がガソリン4WD、RP8が2.0L e:HEV/)
  assert.match(power.text,/2022年発売時/)
  assert.equal(3382500-2998600,383900)
  assert.match(power.text,/38万3,900円/)
  assert.match(seat.text,/定員数だけで3台の取付可否を保証しません/)
  assert.match(garage.text,/4800×1750×1840mm/)
  assert.match(garage.text,/4830×1750×1840mm/)
  assert.equal(4900-4800,100);assert.equal(4900-4830,70)
  assert.match(garage.text,/仮の車庫/)
  assert(stepwgn.references.items.some(x=>x.url.includes('wakuwakugate')))
  assert(stepwgn.references.items.some(x=>x.url.includes('2025/common/pdf')))
})
test('INSIGHT distinguishes older hybrid, ZE4 and contemporary EV without confusing limited launch and availability',()=>{
  assert.equal(insight.generations.length,4)
  assert.equal(insight.generations.at(-1).code,'ZAA-RM7')
  assert.match(insight.quickGuide.intro,/RM7は外部充電するEV/)
  const [,ze4,rm7,cost]=insight.quickGuide.items
  assert.match(ze4.text,/2018年発売時/)
  assert.match(ze4.text,/消費税8%込み/)
  assert.match(ze4.text,/519L/)
  assert.match(rm7.text,/535km/)
  assert.match(rm7.text,/現在の在庫と混同しません/)
  assert.match(insight.evolutionNotes.find(x=>x.title==='充電と航続').text,/50kW以上/)
  assert(insight.references.items.some(x=>x.url.includes('4181213')))
  assert(insight.references.items.some(x=>x.url.includes('4200529')))
  assert.match(cost.text,/公式値・実績ではなく/)
})
test('INSIGHT explicit hypothetical costs are arithmetically consistent',()=>{
  const gas=10000/20*170,electric=10000/6*30
  assert.equal(gas,85000);assert.equal(electric,50000);assert.equal(gas-electric,35000)
  assert.match(insight.quickGuide.items[3].text,/差は3万5,000円/)
  assert.match(insight.quickGuide.items[3].text,/充電損失込みの仮条件/)
})
test('purchase links are distinct, internal and include existing relevant comparison topics',()=>{
  for(const car of [stepwgn,insight]){
    assert(car.quickGuide.links.length>=4)
    assert.equal(car.quickGuide.links.length,new Set(car.quickGuide.links.map(x=>x.href)).size)
    assert(car.quickGuide.links.every(x=>/^\/[a-z0-9-]+\.html$/.test(x.href)))
  }
})
