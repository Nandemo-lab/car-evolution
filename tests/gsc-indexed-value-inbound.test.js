import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import serena from '../src/cars/serena.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const deferred=new Set(JSON.parse(read('docs/operations/phase-v-1018-night-fixed-selection.json')).deferred)
test('Serena and ROOMY guides have purchase decision content and contextual inbound links, without opening held routes',()=>{
  const black=read('serena-c28-2026-black-edition.html')
  const roomy=read('roomy-tank-thor-justy.html')
  assert.match(black,/110,000円.*60か月/)
  assert.match(black,/月あたり約1,833円/)
  assert.match(black,/ローン返済額や実際の維持費ではありません/)
  assert.match(black,/8席必要なら7人仕様を価格比較から外す/)
  assert.match(roomy,/data-used-quote-check="roomy-siblings"/)
  assert.match(roomy,/車台番号と製造時期/)
  assert.match(roomy,/未確認費用を0円扱いしない/)
  for(const [from,to] of [
    ['cars/serena.html','/serena-c28-2026-black-edition.html'],
    ['serena-c28-x-vs-highwaystar.html','/serena-c28-2026-black-edition.html'],
    ['cars/roomy.html','/roomy-tank-thor-justy.html'],
    ['used-car-estimate-repair-warranty-total.html','/roomy-tank-thor-justy.html'],
    ['serena-c28-2026-black-edition.html','/car-tax-insurance-maintenance-budget.html'],
    ['roomy-tank-thor-justy.html','/roomy-m900-2016-2018-2020-smart-assist.html'],
  ]){
    assert(read(from).includes('href="'+to+'"'),from+' -> '+to)
    assert(!deferred.has('/'+from))
    assert(!deferred.has(to))
  }
})
test('visual disclaimer is visible in the quick guide and remains in the expanded history',()=>{
  assert.match(serena.quickGuide.intro,/実車写真集ではなく.*制作画像/)
  assert.match(serena.generationGuide.intro,/実車写真集ではなく.*制作画像/)
})
