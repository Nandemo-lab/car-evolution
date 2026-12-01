import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { crossSegmentGuides } from '../src/data/cross-segment-guides.js'
import { renderCrossGuide } from '../scripts/render-cross-segment-guides.mjs'

test('each comparison has a distinct purchase decision, two official sources and two published cars', async () => {
  assert.equal(crossSegmentGuides.length, 22)
  assert.equal(new Set(crossSegmentGuides.map(guide => guide.slug)).size, crossSegmentGuides.length)
  const pairs = new Set()
  for (const guide of crossSegmentGuides) {
    assert.equal(guide.cars.length, 2)
    assert.equal(guide.questions.length, 3)
    assert.ok(guide.decision.length > 45)
    const pair = guide.cars.map(item => item.slug).sort().join(':')
    assert.ok(!pairs.has(pair), 'a car pair needs one distinct search intent')
    pairs.add(pair)
    for (const item of guide.cars) {
      assert.match(item.source, /^https:\/\/(?:global\.honda\/|global\.toyota\/|global\.nissannews\.com\/|faq2\.nissan\.co\.jp\/|www\.subaru\.co\.jp\/|newsroom\.mazda\.com\/|www\.daihatsu\.com\/|www\.mitsubishi-motors\.com\/)/)
      const module = await import(`../src/cars/${item.slug}.js`)
      assert.ok(module.default.generations[item.generation], `${guide.slug}: unknown generation`)
      if (!module.default.generations[item.generation].image) {
        assert.equal(item.slug, 'harrier', 'other missing artwork needs individual review')
        assert.equal(item.generation, 3)
      }
    }
  }
})

test('rendered article shares the actual two generation indices and has static links', async () => {
  for (const guide of crossSegmentGuides) {
    const html = await renderCrossGuide(guide)
    assert.match(html, new RegExp(`left=${guide.cars[0].slug}%3A${guide.cars[0].generation}`))
    assert.match(html, new RegExp(`right=${guide.cars[1].slug}%3A${guide.cars[1].generation}`))
    const missing = (await Promise.all(guide.cars.map(async item =>
      (await import(`../src/cars/${item.slug}.js`)).default.generations[item.generation].image))).filter(image => !image).length
    assert.equal((html.match(/<img /g) || []).length, 2 - missing)
    assert.equal((html.match(/制作画像は外観不一致のため掲載を停止/g) || []).length, missing)
    assert.doesNotMatch(html, /src="(?:null|undefined)"/)
    assert.equal((html.match(/メーカー発表資料/g) || []).length, 2)
    assert.equal(html, await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8'))
  }
})
