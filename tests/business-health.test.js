import assert from 'node:assert/strict'
import test from 'node:test'
import { inspect } from '../scripts/check-business-health.mjs'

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
