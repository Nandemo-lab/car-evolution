import test from 'node:test'
import assert from 'node:assert/strict'
import car from '../src/cars/roox.js'
import comparison from '../src/data/comparisons/roox-b4-vs-bb.js'
const source='https://global.nissannews.com/ja-JP/releases/261119-01-j'
test('ROOX November 2026 maintenance has dated official source in both articles',()=>{
  assert.ok(car.references.items.some(x=>x.url===source))
  assert.ok(comparison.sources.some(x=>x.href===source))
  const entry=car.generationGuide.items.find(x=>x.title.includes('2026年11月19日'))
  assert.match(entry.description,/198万2,200円/)
  assert.match(entry.description,/213万8,400円/)
  assert.match(comparison.changes[0].text,/231万8,800円/)
  assert.match(comparison.changes[0].text,/245万1,900円/)
})
test('new grade prices do not overwrite older comparison dimensions, images or generation IDs',()=>{
  assert.equal(car.generations[1].title,'BB系')
  assert.equal(car.generations[1].image,'/images/cars/roox/bb2a-2025-highway-star.webp')
  assert.deepEqual(comparison.dimensions[0],['全長','3,395 mm','3,395 mm'])
  assert.equal(comparison.cars[1].label,'2025年10月 · 4BA-BB2A · 2WD')
  assert.match(comparison.imageNote,/画像比較対象外/)
})
