import {test} from 'node:test'
import assert from 'node:assert/strict'
import alphard from '../src/cars/alphard.js'
test('Alphard intent answer maps representative types, propulsion and seating with official evidence',()=>{
  assert.match(alphard.quickGuide.intro,/ANH10Wは10系.*ANH20Wは20系.*AGH30Wは30系.*AGH40Wは40系/)
  const details=alphard.quickGuide.items[1].text
  assert.match(details,/AGH40W／AGH45Wはガソリン.*AAHH40W／AAHH45WはHEV.*AAHP45WはPHEV.*45Wも40系/)
  assert.match(details,/HEV Zは7人乗り.*PHEV Executive Loungeは6人乗り/)
  assert.match(details,/https:\/\/toyota\.jp\/pages\/contents\/request\/webcatalog\/alphard\/alphard_main_202512\.pdf/)
})
test('Alphard retains its search snippet and all approved guides, promoting generation comparison',()=>{
  assert.equal(alphard.seo.title,'アルファード歴代10・20・30・40系の違い｜型式と定員 | CarVista')
  assert.equal(alphard.seo.description,'アルファード全4世代の年式・型式を比較。30系2018年改良と40系2023年登場、HEV7人乗りと2025年追加PHEV6人乗りを分けて購入判断します。')
  const hrefs=alphard.guides.map(x=>x.href)
  assert.deepEqual(hrefs.slice(0,2),['/alphard-20-vs-30.html','/alphard-30-vs-40.html'])
  assert.deepEqual(new Set(hrefs),new Set(['/alphard-20-vs-30.html','/alphard-30-vs-40.html','/alphard-40-z-vs-executive-lounge.html','/alphard-40-hev-vs-phev-seats.html','/compare-alphard-vellfire.html','/alphard-30-zenki-kouki.html']))
})
