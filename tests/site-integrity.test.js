import test from 'node:test'
import assert from 'node:assert/strict'
import { canonicalLinks, inspectSitemap, pathForLocalLink, staticFragmentFailure } from '../scripts/site-integrity.mjs'

test('sitemap rejects duplicates and any entry outside the site', () => {
  const xml = '<urlset><url><loc>https://carvista.jp/</loc></url><url><loc>https://carvista.jp/</loc></url><url><loc>https://other.example/a</loc></url><url><loc>https://carvista.jp/a?draft=1</loc></url></urlset>'
  const { paths, failures } = inspectSitemap(xml, 'https://carvista.jp')
  assert.deepEqual([...paths], ['/'])
  assert.deepEqual(failures.map(item => item.type), ['sitemap-duplicate', 'sitemap-url-invalid', 'sitemap-url-invalid'])
  assert.deepEqual(inspectSitemap('<urlset/>', 'https://carvista.jp').failures, [{ type: 'sitemap-empty' }])
})

test('canonical count includes both common attribute orders', () => {
  assert.deepEqual(canonicalLinks('<link href="https://carvista.jp/a" rel="canonical"><link rel="canonical" href="https://carvista.jp/b">'), [
    'https://carvista.jp/a', 'https://carvista.jp/b',
  ])
})

test('query and fragment links resolve to their target page without granting foreign URLs', () => {
  assert.equal(pathForLocalLink('/cars/noah.html', '../choose-two-vehicles.html?left=noah%3A2&amp;right=voxy%3A3#result'), '/choose-two-vehicles.html')
  assert.equal(pathForLocalLink('/cars/noah.html', '//evil.example/'), null)
  assert.equal(pathForLocalLink('/cars/noah.html', 'https://evil.example/'), null)
})

test('cross-page anchors must exist, including percent-encoded Japanese IDs', () => {
  const target = '<main><section id="確認事項"></section><div id=\'specs\'></div></main>'
  assert.equal(staticFragmentFailure(target, '/cars/noah.html?year=2022#%E7%A2%BA%E8%AA%8D%E4%BA%8B%E9%A0%85'), null)
  assert.equal(staticFragmentFailure(target, '/cars/noah.html#specs'), null)
  assert.deepEqual(staticFragmentFailure(target, '/cars/noah.html#missing'), { type: 'target-anchor-missing', fragment: 'missing' })
  assert.deepEqual(staticFragmentFailure(target, '/cars/noah.html#%ZZ'), { type: 'target-anchor-invalid', fragment: '%ZZ' })
})
