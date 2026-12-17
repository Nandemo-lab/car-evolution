import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vezel from '../src/cars/vezel.js'

const article = href => readFileSync(new URL(`..${href}`, import.meta.url), 'utf8')

test('VEZEL model comparison keeps both original generation routes and exposes two dated purchase decisions', () => {
  assert.deepEqual(vezel.quickGuide.links.map(x => x.href), [
    '/vezel-ru-vs-rv.html', '/vezel-2024-vs-2026.html',
  ])
  assert.equal(vezel.quickGuide.items.length, 3)
  const links = vezel.comparisonFollowups
  assert.equal(links.length, 2) // shared renderer intentionally displays only two
  assert.deepEqual(links.map(x => x.href), [
    '/vezel-rv-2021-ehev-x-ff-vs-4wd.html', '/vezel-2026-ehev-x-vs-z-grade.html',
  ])
  for (const item of links) {
    assert.match(item.href, /^\/[a-z0-9-]+\.html$/)
    assert.ok(item.label.length > 10)
    assert.match(article(item.href), /<h1\b/)
  }
})

test('purchase guidance distinguishes model-year conditions and is traceable to existing official-source guides', () => {
  assert.match(vezel.quickGuide.items[0].text, /2021年発売時のe:HEV XはFFと4WDで22万円差/)
  assert.match(vezel.quickGuide.items[0].text, /上級Zの装備差と駆動方式の差を混ぜず/)
  assert.match(article(vezel.comparisonFollowups[0].href), /2,658,700円、4WDは2,878,700円/)
  assert.match(article(vezel.comparisonFollowups[0].href), /4210422-vezel\.html/)
  assert.match(vezel.quickGuide.items[1].text, /2026年10月改良後のe:HEV Xにも前席ヒーターや後席USB Type-C/)
  assert.match(vezel.quickGuide.items[1].text, /同年・同駆動のX/)
  assert.match(article(vezel.comparisonFollowups[1].href), /前席ヒーター、後席ベンチレーションとUSB Type-C 2口/)
  assert.match(article(vezel.comparisonFollowups[1].href), /4261022-vezel\.html/)
  assert.ok(vezel.references.items.some(x => x.url.includes('4210422-vezel.html')))
  assert.ok(vezel.references.items.some(x => x.url.includes('4261022-vezel.html')))
})
