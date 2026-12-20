import test from 'node:test'
import assert from 'node:assert/strict'
import car from '../src/cars/corolla-cross.js'
test('Corolla Cross 2025 tire sizing is grade specific and does not imply fitment',()=>{
  const text=car.quickGuide.items[1].text
  assert.match(text,/GR SPORTは225\/45R19、Zは225\/50R18、S・Gは215\/60R17/)
  assert.match(text,/当時の標準サイズ/)
  assert.match(text,/適合を保証しません/)
  assert.match(text,/荷重指数・干渉/)
  assert.match(text,/フロアマット.*固定具.*重ね敷き/)
  assert.ok(car.references.items.some(x=>x.url==='https://toyota.jp/pages/contents/corollacross/001_p_003/pdf/corollacross_equipment_compare_202505.pdf#page=1'))
})
test('Existing snippet and guides preserved; only verified purchase paths added',()=>{
  assert.equal(car.seo.title,'カローラクロスの年式・型式・2023/2025年改良の違い｜中古車と用品選び | CarVista')
  assert.equal(car.seo.description,'カローラクロス10系の2021年・2023年・2025年の年式差、型式、外観とグレードを公式資料で比較。中古車予算、タイヤ、フロアマット等の用品購入前に適合・工賃を確認する手順も解説します。')
  assert.deepEqual(car.quickGuide.links.map(x=>x.href),['/corolla-cross-2023-vs-2025.html','/corolla-cross-2025-z-vs-gr-sport.html','/corollacross-2025-hybrid-g-vs-s-ff-wheel-budget.html','/corollacross-2026-z-adventure-accessory-cost.html','/choose-two-vehicles.html'])
  assert.deepEqual(car.guides.map(x=>x.href),['/corollacross-2026-z-adventure-exterior-used.html','/crv-rs-corollacross-2025-family-suv.html','/corolla-cross-2025-z-vs-gr-sport.html','/corolla-cross-2023-vs-2025.html','/rav4-50-vs-60.html'])
  assert.equal(car.generations.length,1)
})
