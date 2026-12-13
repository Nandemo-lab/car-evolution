import test from 'node:test'
import assert from 'node:assert/strict'
import spacia from '../src/cars/spacia.js'

test('Spacia model-code landing page answers the observed model-year queries without inventing a fourth generation', () => {
  assert.match(spacia.seo.title, /スペーシアの型式・年式一覧/)
  for (const code of ['MK32S', 'MK42S', 'MK53S', 'MK94S', 'MK54S']) {
    assert.ok(spacia.seo.title.includes(code), code)
    assert.ok(spacia.generationGuide.intro.includes(code), code)
  }
  assert.equal(spacia.generations.length, 3)
  assert.match(spacia.generationGuide.intro, /MK54SとMK94Sは別世代という意味ではありません/)
  assert.ok(spacia.references.items.some(item => item.url === 'https://www.suzuki.co.jp/about/csr/environmental_info/pdf/spacia.pdf'))
  assert.ok(spacia.quickGuide.links.some(link => link.href === '/spacia-model-code-years.html'))
})
