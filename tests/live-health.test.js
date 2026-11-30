import test from 'node:test'
import assert from 'node:assert/strict'
import { checkLiveHealth } from '../scripts/check-live-health.mjs'

const page = path => `<!doctype html><link rel="canonical" href="https://carvista.jp${path}"><h1>CarVista</h1>`
const sitemap = '<urlset><url><loc>https://carvista.jp/</loc></url></urlset>'
const fake = (status = 200, alter = {}) => async url => ({
  status: alter[url.pathname]?.status ?? status,
  text: async () => alter[url.pathname]?.body ?? (url.pathname === '/sitemap.xml' ? sitemap : page(url.pathname)),
})

test('site health checks only public documents without loading ads or scripts', async () => {
  const seen = []
  const result = await checkLiveHealth(async (url, options) => {
    seen.push([url.pathname, options.redirect])
    return fake()(url)
  })
  assert.deepEqual(result.errors, [])
  assert.deepEqual(seen, [['/', 'error'], ['/cars/voxy.html', 'error'], ['/sitemap.xml', 'error']])
})

test('site health reports broken canonical, lost sitemap and HTTP failure', async () => {
  const result = await checkLiveHealth(fake(200, {
    '/': { body: '<html><h1>Access denied</h1></html>' },
    '/cars/voxy.html': { status: 503 },
    '/sitemap.xml': { body: '<html>Unavailable</html>' },
  }))
  assert.deepEqual(result.errors, ['/: canonical missing', '/cars/voxy.html: HTTP 503', '/sitemap.xml: invalid sitemap'])
})

test('noindex is detected regardless of meta attribute order and response header', async () => {
  const result = await checkLiveHealth(async url => ({
    status: 200,
    headers: { get: () => url.pathname === '/cars/voxy.html' ? 'noindex, nofollow' : null },
    text: async () => url.pathname === '/sitemap.xml' ? sitemap :
      page(url.pathname) + (url.pathname === '/' ? '<meta content="noindex, nofollow" name="robots">' : ''),
  }))
  assert.deepEqual(result.errors, ['/: noindex', '/cars/voxy.html: noindex'])
})
