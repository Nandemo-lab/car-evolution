import test from 'node:test'
import assert from 'node:assert/strict'
import aqua from '../src/cars/aqua.js'

test('Aqua hub preserves both generation identities and distinguishes 2021 B battery exception', () => {
  assert.equal(aqua.generations.length,2)
  assert.deepEqual(aqua.generations.map(g=>g.title),['NHP10','MXPK10系'])
  const guide=aqua.generationGuide.items
  assert.match(guide[1].description,/2021年発売時はB以外がバイポーラ型ニッケル水素電池/)
  assert.match(guide[3].description,/初度登録月だけで改良前後を断定しません/)
  assert.match(guide[3].description,/電池診断・整備履歴・保証/)
  assert.match(guide[3].description,/車庫の制限/)
  assert.match(guide[3].description,/諸費用込みの見積もり/)
  assert.match(aqua.seo.title,/歴代・型式と中古の選び方/)
  assert.match(aqua.seo.description,/FF\/E-Four/)
})
test('Aqua hub adds an existing battery decision guide without removing prior connections', () => {
  assert.deepEqual(aqua.guides.map(g=>g.href),[
    '/aqua-nhp10-2011-l-vs-s-ff-used-value.html',
    '/aqua-2021-ff-vs-efour-choice.html','/aqua-2011-vs-2021-exterior.html',
    '/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html','/cars/prius.html','/cars/yaris.html',
  ])
  assert.match(aqua.guides[1].description,/見積もりによる保有費/)
  assert.ok(aqua.references.items.some(r=>r.url==='https://global.toyota/jp/newsroom/toyota/35550666.html'))
})
