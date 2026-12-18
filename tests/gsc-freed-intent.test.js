import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import freed from '../src/cars/freed.js'
const obs = JSON.parse(readFileSync(new URL('../docs/operations/gsc-freed-intent-20261218.json', import.meta.url)))
const modelGuide = readFileSync(new URL('../freed-model-code-years.html', import.meta.url),'utf8')
test('FREED exact-page GSC observations remain a dated partial baseline',()=>{
  assert.deepEqual([obs.from,obs.through,obs.clicks,obs.impressions,obs.averagePosition],['2026-11-19','2026-12-16',11,424,9.1])
  assert(obs.queryExamples.every(([,clicks,impressions])=>impressions>=clicks))
  assert.match(obs.note,/no uplift/)
})
test('FREED hub directly answers GT/GB year and face intent while preserving official source and decision links',()=>{
  assert.match(freed.seo.title,/歴代の顔・年式一覧.*GT系とは/)
  assert.match(freed.generationGuide.intro,/GT系とは2024年6月発売の3代目/)
  assert.match(freed.generationGuide.intro,/2019年改良は2代目、2026年11月改良は3代目/)
  assert.match(freed.quickGuide.items[0].text,/GT番号だけでは定員やスロープ仕様を確定できない/)
  assert.equal(freed.generations.length,3)
  assert(freed.references.items.some(e=>e.url==='https://www.honda.co.jp/FREED/common/pdf/freed_spec_list.pdf'))
  for(const [a,b,mode] of [['GT1','GT3','ガソリン AIR'],['GT2','GT4','ガソリン CROSSTAR'],['GT5','GT7','e:HEV AIR'],['GT6','GT8','e:HEV CROSSTAR']]){
    assert(modelGuide.includes(mode+'</th><td>'+a+'</td><td>'+b+'</td>'))
    assert(freed.quickGuide.items[0].text.includes(a+'・'+b+'が'+mode.replace(' ',''))||freed.quickGuide.items[0].text.includes(a+'・'+b+'が'+mode))
  }
  assert.deepEqual(freed.quickGuide.links.map(e=>e.href),['/freed-model-code-years.html','/freed-2024-seats-used-check.html','/freed-gb5-zenki-kouki.html','/freed-gen2-vs-gen3.html'])
})
