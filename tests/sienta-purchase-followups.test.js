import test from 'node:test'
import assert from 'node:assert/strict'
import sienta from '../src/cars/sienta.js'

test('Sienta hub puts seating before fuel and preserves the model-specific comparison conditions',()=>{
  const item=sienta.quickGuide.items.slice(0,3).find(row=>row.title==='5人・7人と動力方式を選ぶ順番')
  assert.match(item.text,/6人以上の同乗.*定員を先に/)
  assert.match(item.text,/2025年8月Z・ハイブリッドE-Four/)
  assert.match(item.text,/2022年発売時Z・FF・7人同士/)
  assert.match(item.text,/流用しない/)
  for(const target of ['/sienta-2025-z-efour-five-vs-seven-cargo.html','/sienta-10-gas-vs-hybrid-choice.html']) {
    assert.equal(sienta.quickGuide.links.slice(0,2).filter(link=>link.href===target).length,1)
    assert.ok(sienta.guides.some(link=>link.href===target))
  }
  assert.match(sienta.seo.title,/シエンタ歴代の型式・年式/)
})
