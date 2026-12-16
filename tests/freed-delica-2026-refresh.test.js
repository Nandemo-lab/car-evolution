import test from 'node:test'
import assert from 'node:assert/strict'
import freed from '../src/cars/freed.js'
import freedCompare from '../src/data/comparisons/freed-gen2-vs-gen3.js'
import mini from '../src/cars/delica-mini.js'
import miniCompare from '../src/data/comparisons/delica-mini-b3-vs-ba.js'
const h='https://global.honda/jp/news/2026/4261119-freed.html'
const m='https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261203_1.html'
test('FREED 2026 refresh stays in same generation, includes price and BLACK STYLE exception',()=>{
  assert.equal(freed.generations.length,3)
  for(const d of [freed,freedCompare]){
    const json=JSON.stringify(d)
    for(const x of [h,'344万4,100円','335万6,100円','BLACK STYLE','ETC2.0','5人']) assert.ok(json.includes(x),x)
  }
})
test('Delica MINI 2026 refresh distinguishes roof rail deletion and price from 2025 release',()=>{
  assert.equal(mini.generations.length,2)
  for(const d of [mini,miniCompare]){
    const json=JSON.stringify(d)
    for(const x of [m,'200万9,700円','222万4,200円','非装着','2026年12月3日']) assert.ok(json.includes(x),x)
  }
})
