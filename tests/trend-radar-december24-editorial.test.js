import test from 'node:test'
import assert from 'node:assert/strict'
import pajero from '../src/cars/pajero.js'
import spacia from '../src/cars/spacia.js'
import vezel from '../src/cars/vezel.js'
import spaciaCompare from '../src/data/comparisons/spacia-mk53s-vs-mk94s.js'
import vezelCompare from '../src/data/comparisons/vezel-2024-vs-2026.js'
test('December 2026 editorial facts preserve prior generation and image selection',()=>{
 const latest=pajero.generations.at(-1)
 assert.equal(pajero.generations.length,5)
 assert.equal(latest.code,'3DA-LH3W')
 assert.equal(latest.period,'2026年12月17日 国内発売')
 assert.notEqual(latest.excludeFromYearFinder,true)
 assert.equal(latest.image,'/images/cars/pajero/pajero-current-studio-v1.webp')
 assert.equal(spacia.generations.length,3)
 assert.equal(vezel.generations.length,2)
 for (const d of [spacia,spaciaCompare]) {
   const j=JSON.stringify(d)
   for(const x of ['161万2,600円','5万5,000円','2027年1月18日','https://www.suzuki.co.jp/release/a/2026/1221a/']) assert.ok(j.includes(x),x)
 }
 for (const d of [vezel,vezelCompare]) {
   const j=JSON.stringify(d)
   for(const x of ['343万9,700円','39万500円','Honda S+ Shift','https://global.honda/jp/news/2026/4261217-vezel.html']) assert.ok(j.includes(x),x)
 }
 assert.ok(JSON.stringify(spacia).includes('2人乗り軽商用車'))
})
