import test from 'node:test'
import assert from 'node:assert/strict'
import { applyDesignPolish } from '../scripts/design-polish-r5.mjs'
import alphard from '../src/data/comparisons/alphard-30-vs-40.js'

const path = '/alphard-30-vs-40.html'
const header = '<header class="comparison-hero comparison-hero-compact"><a class="comparison-home" href="/">CARVISTA</a><h1>アルファード30系と40系</h1></header>'
const figures = alphard.cars.map(car => '<article class="lc-car"><div class="lc-car-visual"><img src="'+car.image+'" alt="'+car.alt+'" /></div><div class="lc-car-copy"><h3>'+car.name+'</h3><p>'+car.text+'</p></div></article>').join('')
const disclosure = '<p class="lc-image-disclosure">比較画像は制作ビジュアルです。実車写真ではありません。外装は年式・グレード・用品で異なります。</p>'
const fixture = '<html><head><title>ALPHARD</title></head><body><main id="generation-comparison-page">'+header+'<section class="lc-section lc-visual-first"><button data-comparison-view="single">1台ずつ</button><div class="lc-cars" data-comparison-view-target>'+figures+'</div>'+disclosure+'</section><form id="keep"><input name="original"></form><a href="https://example.com/">元の根拠</a></main></body></html>'
test('ALPHARD existing comparison toggle uses original assets and data values',()=>{
  assert.equal(alphard.imageViewToggle,true)
  assert.deepEqual(alphard.cars.map(car=>car.image),['/images/cars/alphard/gen3-2015.webp','/images/cars/alphard/gen4-2023.webp'])
  assert.deepEqual(alphard.dimensions,[['全長','4,945 mm','4,995 mm'],['全幅','1,850 mm','1,850 mm'],['全高','1,950 mm','1,935 mm'],['ホイールベース','3,000 mm','3,000 mm']])
})
test('route-specific CSS and nav do not alter the original comparison figures, caveat, form or source',()=>{
  const r = applyDesignPolish(fixture,path)
  assert.equal(r.changed,true)
  assert.ok(r.html.includes(figures))
  assert.ok(r.html.includes(disclosure))
  assert.ok(r.html.includes('<form id="keep"><input name="original"></form>'))
  assert.ok(r.html.includes('<a href="https://example.com/">元の根拠</a>'))
  assert.ok(r.html.includes('cv-r8-comparison-nav'))
  assert.ok(r.html.includes('aspect-ratio:1000/758'))
  assert.ok(r.html.includes('車体サイズの実測比較ではありません。'))
  assert.equal(applyDesignPolish(r.html,path).html,r.html)
})
test('missing known image, locked PRIUS and other unrelated routes fail closed',()=>{
  const changedFixture = fixture.replace('/images/cars/alphard/gen3-2015.webp','/unknown.webp')
  assert.equal(applyDesignPolish(changedFixture,path).html,changedFixture)
  assert.equal(applyDesignPolish(fixture,'/prius-50-vs-60.html').html,fixture)
  assert.equal(applyDesignPolish(fixture,'/alphard-20-vs-30.html').html,fixture)
})
