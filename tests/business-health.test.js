import assert from 'node:assert/strict'
import test from 'node:test'
import { inspect, sampleSitemapPages } from '../scripts/check-business-health.mjs'

const target = [{ name: 'sample', origin: 'https://example.test', minSitemapUrls: 2 }]
test('flags a broken homepage or a shrinking sitemap without requesting credentials', async () => {
  const requests = []
  const fetcher = async (url) => {
    requests.push(url)
    if (url.endsWith('/sitemap.xml')) return { ok: true, status: 200, text: async () => '<urlset><url><loc>https://example.test/</loc></url></urlset>' }
    return { ok: false, status: 503 }
  }
  const [result] = await inspect(target, fetcher)
  assert.deepEqual(result.errors, ['homepage HTTP 503', 'sitemap URLs 1 < 2'])
  assert.deepEqual(requests, ['https://example.test/', 'https://example.test/sitemap.xml'])
})

test('samples site pages without following foreign links and reports a broken sample', async () => {
  const xml = '<urlset><loc>https://example.test/a</loc><loc>https://other.test/x</loc><loc>https://example.test/b</loc><loc>https://example.test/c</loc></urlset>'
  assert.deepEqual(sampleSitemapPages(xml, 'https://example.test'), {
    count: 4, urls: ['https://example.test/a', 'https://example.test/b', 'https://example.test/c'],
  })
  const requests = []
  const fetcher = async (url) => {
    requests.push(url)
    if (url.endsWith('/sitemap.xml')) return { ok: true, status: 200, text: async () => xml }
    return { ok: !url.endsWith('/b'), status: url.endsWith('/b') ? 404 : 200 }
  }
  const [result] = await inspect([{ ...target[0], minSitemapUrls: 3 }], fetcher)
  assert.deepEqual(result.errors, ['sampled page /b HTTP 404'])
  assert.deepEqual(requests.slice(2), ['https://example.test/a', 'https://example.test/b', 'https://example.test/c'])
})
