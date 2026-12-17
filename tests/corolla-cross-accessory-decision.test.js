import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import data from '../src/cars/corolla-cross.js'
const html=readFileSync(new URL('../cars/corolla-cross.html',import.meta.url),'utf8')
test('Corolla Cross purchase guide stays on the established hub with matching year and intent metadata',()=>{
  assert.match(data.seo.title,/年式・型式.*2023\/2025年改良/)
  assert.match(data.seo.description,/中古車予算.*フロアマット.*適合・工賃/)
  assert.match(html,/src="\/src\/entries\/corolla-cross.js"/)
  assert.match(html,/掲載している画像は実車の写真ではありません/)
})
test('Accessories are decision checks, not unverified fitment or actual product prices',()=>{
  assert.match(html,/型式・製造時期・グレード・駆動方式/)
  assert.match(html,/既存マットの上に重ねない/)
  assert.match(html,/適合確認できない商品は選びません/)
  assert.match(html,/ラゲージマット.*現車で確認/)
  assert.match(html,/ドライブレコーダー.*本体・配線・取付工賃・保証/)
  assert.match(html,/manual\.toyota\.jp\/toyota\/corolla_cross\/corolla_cross\/2109/)
  assert.match(html,/COROLLA-CROSS-HEV_OM_JP_M16554_1_2505\.pdf#page=26/)
  assert.match(html,/これは計算例で、実売価格・特定商品の適合を示すものではありません/)
  assert.equal(35000+12000-(40000+5000),2000)
  assert.match(html,/A案47,000円・B案45,000円でB案が2,000円/)
})
test('Existing article links are preserved; new official decision link targets an existing article',()=>{
  for(const path of ['corolla-cross-2021-s-hybrid-gas-fuel-cost.html','corollacross-2025-hybrid-g-vs-s-ff-wheel-budget.html','corollacross-2026-z-adventure-accessory-cost.html','prius60-corolla-cross-family-choice.html','corolla-cross-2021-s-vs-voxy-90-2022-sg-family-parking.html']){
    assert.ok(html.includes('href="/'+path+'"'),path)
    assert.ok(existsSync(new URL('../'+path,import.meta.url)),path)
  }
})
