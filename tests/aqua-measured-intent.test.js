import test from 'node:test'
import assert from 'node:assert/strict'
import aqua from '../src/cars/aqua.js'
test('Aqua 2021 query answer maps all four type codes to grade and drivetrain',()=>{
  assert.match(aqua.quickGuide.intro,/2WDのBがMXPK10、X・G・ZがMXPK11。E-FourではBがMXPK15、X・G・ZがMXPK16/)
  assert.match(aqua.quickGuide.items[0].text,/Bはリチウムイオン電池、X・G・Zはバイポーラ型ニッケル水素電池/)
  assert.match(aqua.quickGuide.items[0].text,/現在販売中のグレード構成・改良後/)
  assert.ok(aqua.references.items.some(x=>x.url==='https://toyota.jp/pages/contents/carlineup/archive/aqua/2021-07/pdf/aqua_main_s_202107.pdf#page=16'))
})
test('No snippet change and preserve established guides; add useful existing purchase paths',()=>{
  assert.equal(aqua.seo.title,'アクア 歴代・型式と中古の選び方｜NHP10・MXPK10系 | CarVista')
  assert.equal(aqua.seo.description,'トヨタ アクア初代NHP10と2代目MXPK10系の型式、改良前後、FF/E-Fourの違いを公式資料で整理。中古購入前の駆動用電池診断、駐車場、支払総額の比較手順も解説します。')
  assert.deepEqual(aqua.guides.map(x=>x.href),['/aqua-nhp10-2011-l-vs-s-ff-used-value.html','/aqua-2021-ff-vs-efour-choice.html','/aqua-2011-vs-2021-exterior.html','/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html','/cars/prius.html','/cars/yaris.html'])
  assert.deepEqual(aqua.quickGuide.links.map(x=>x.href),['/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html','/aqua-2021-ff-vs-efour-choice.html','/choose-two-vehicles.html','/used-car-estimate-compare.html'])
  assert.equal(aqua.generations.length,2)
})
